import { Router } from 'express';
import { pool } from '../db.js';
import { ErrorHttp } from '../errores.js';
import { calcularTotal, esEstado, idDeRuta, validarCambioDeEstado, validarItems } from '../reglas.js';
import { cooperativaActual, requiereUsuario, usuarioActual } from '../sesion.js';
import type { EstadoPedido, ItemPedido, Pedido } from '../tipos.js';

export const pedidosRouter = Router();

interface FilaPedido {
  id: number;
  comprador_id: number;
  cooperativa_id: number;
  estado: EstadoPedido;
  total: string;
  creado_en: Date;
}

interface FilaItem {
  pedido_id: number;
  producto_id: number;
  nombre: string;
  cantidad: number;
  precio_unitario: string;
}

/** Trae los items de varios pedidos y arma la respuesta del contrato. */
async function armarPedidos(filas: FilaPedido[]): Promise<Pedido[]> {
  if (filas.length === 0) return [];
  const { rows: items } = await pool.query<FilaItem>(
    `SELECT i.pedido_id, i.producto_id, p.nombre, i.cantidad, i.precio_unitario
     FROM pedido_items i JOIN productos p ON p.id = i.producto_id
     WHERE i.pedido_id = ANY($1::int[]) ORDER BY i.id`,
    [filas.map((f) => f.id)],
  );
  return filas.map((f) => ({
    id: f.id,
    compradorId: f.comprador_id,
    cooperativaId: f.cooperativa_id,
    estado: f.estado,
    total: Number(f.total),
    creadoEn: f.creado_en.toISOString(),
    items: items
      .filter((i) => i.pedido_id === f.id)
      .map((i) => ({
        productoId: i.producto_id,
        nombre: i.nombre,
        cantidad: i.cantidad,
        precioUnitario: Number(i.precio_unitario),
      })),
  }));
}

// POST /api/pedidos (comprador). Todo en una transacción.
pedidosRouter.post('/', requiereUsuario('comprador'), async (req, res) => {
  const comprador = usuarioActual(res);
  const items = validarItems(req.body);
  const ids = items.map((i) => i.productoId);

  const cliente = await pool.connect();
  try {
    await cliente.query('BEGIN');

    const { rows: productos } = await cliente.query<{ id: number; cooperativa_id: number; nombre: string; stock: number }>(
      'SELECT id, cooperativa_id, nombre, stock FROM productos WHERE id = ANY($1::int[]) AND activo',
      [ids],
    );
    if (productos.length !== ids.length) {
      throw new ErrorHttp(404, 'Algún producto del pedido no existe o ya no está a la venta');
    }
    const cooperativas = new Set(productos.map((p) => p.cooperativa_id));
    if (cooperativas.size > 1) {
      throw new ErrorHttp(400, 'Un pedido solo puede tener productos de una cooperativa');
    }
    const cooperativaId = productos[0]!.cooperativa_id;

    // Descuenta stock solo si alcanza. El precio sale de la base, nunca del front.
    const detalle: ItemPedido[] = [];
    for (const item of items) {
      const { rows } = await cliente.query<{ precio: string; nombre: string }>(
        'UPDATE productos SET stock = stock - $1 WHERE id = $2 AND stock >= $1 RETURNING precio, nombre',
        [item.cantidad, item.productoId],
      );
      const fila = rows[0];
      if (!fila) {
        const producto = productos.find((p) => p.id === item.productoId)!;
        throw new ErrorHttp(409, `No hay stock suficiente de '${producto.nombre}' (quedan ${producto.stock})`);
      }
      detalle.push({ ...item, nombre: fila.nombre, precioUnitario: Number(fila.precio) });
    }

    const total = calcularTotal(detalle);
    const { rows: pedidos } = await cliente.query<FilaPedido>(
      `INSERT INTO pedidos (comprador_id, cooperativa_id, total) VALUES ($1, $2, $3)
       RETURNING id, comprador_id, cooperativa_id, estado, total, creado_en`,
      [comprador.id, cooperativaId, total],
    );
    const pedido = pedidos[0]!;
    for (const d of detalle) {
      await cliente.query(
        'INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario) VALUES ($1, $2, $3, $4)',
        [pedido.id, d.productoId, d.cantidad, d.precioUnitario],
      );
    }
    await cliente.query('COMMIT');

    const respuesta: Pedido = {
      id: pedido.id,
      compradorId: pedido.comprador_id,
      cooperativaId: pedido.cooperativa_id,
      estado: pedido.estado,
      total: Number(pedido.total),
      creadoEn: pedido.creado_en.toISOString(),
      items: detalle,
    };
    res.status(201).json(respuesta);
  } catch (error) {
    await cliente.query('ROLLBACK');
    throw error;
  } finally {
    cliente.release();
  }
});

// GET /api/pedidos?estado=recibido. Cada uno ve los suyos.
pedidosRouter.get('/', requiereUsuario(), async (req, res) => {
  const usuario = usuarioActual(res);
  const estado = req.query.estado;
  if (estado !== undefined && !esEstado(estado)) {
    throw new ErrorHttp(400, 'Estado inválido. Valores posibles: recibido, preparado, entregado');
  }
  const columna = usuario.rol === 'cooperativa' ? 'cooperativa_id' : 'comprador_id';
  const valor = usuario.rol === 'cooperativa' ? usuario.cooperativaId : usuario.id;
  const { rows } = await pool.query<FilaPedido>(
    `SELECT id, comprador_id, cooperativa_id, estado, total, creado_en FROM pedidos
     WHERE ${columna} = $1 AND ($2::text IS NULL OR estado = $2)
     ORDER BY creado_en DESC, id DESC`,
    [valor, estado ?? null],
  );
  res.json(await armarPedidos(rows));
});

// PATCH /api/pedidos/:id/estado (cooperativa dueña). Solo avanza al estado siguiente.
pedidosRouter.patch('/:id/estado', requiereUsuario('cooperativa'), async (req, res) => {
  const id = idDeRuta(req.params.id, 'Pedido');
  const cooperativaId = cooperativaActual(res);
  const nuevo: unknown = (req.body as Record<string, unknown> | undefined)?.estado;

  // AND cooperativa_id: si el pedido es de otra cooperativa, 404 igual que si no existiera (OWASP A01).
  const { rows } = await pool.query<{ estado: EstadoPedido }>(
    'SELECT estado FROM pedidos WHERE id = $1 AND cooperativa_id = $2',
    [id, cooperativaId],
  );
  const actual = rows[0];
  if (!actual) throw new ErrorHttp(404, 'Pedido no encontrado');

  const estado = validarCambioDeEstado(actual.estado, nuevo);
  // "AND estado = $4" evita que dos clics simultáneos salteen un estado.
  const { rowCount } = await pool.query(
    'UPDATE pedidos SET estado = $1 WHERE id = $2 AND cooperativa_id = $3 AND estado = $4',
    [estado, id, cooperativaId, actual.estado],
  );
  if (rowCount === 0) throw new ErrorHttp(400, 'El pedido cambió mientras tanto; recargá la lista');
  res.json({ id, estado });
});
