import { Router } from 'express';
import { pool } from '../db.js';
import { ErrorHttp } from '../errores.js';
import { idDeRuta, validarProducto } from '../reglas.js';
import { cooperativaActual, requiereUsuario } from '../sesion.js';
import type { Producto } from '../tipos.js';

export const productosRouter = Router();

interface FilaProducto {
  id: number;
  cooperativa_id: number;
  nombre: string;
  descripcion: string | null;
  precio: string; // NUMERIC llega como texto
  stock: number;
}

const COLUMNAS = 'id, cooperativa_id, nombre, descripcion, precio, stock';

function aProducto(f: FilaProducto): Producto {
  return {
    id: f.id,
    cooperativaId: f.cooperativa_id,
    nombre: f.nombre,
    descripcion: f.descripcion,
    precio: Number(f.precio),
    stock: f.stock,
  };
}

// GET /api/productos?cooperativaId=1
productosRouter.get('/', async (req, res) => {
  const filtro = req.query.cooperativaId;
  if (filtro !== undefined) {
    const cooperativaId = Number(filtro);
    if (!Number.isInteger(cooperativaId) || cooperativaId <= 0) {
      throw new ErrorHttp(400, 'cooperativaId inválido');
    }
    const { rows } = await pool.query<FilaProducto>(
      `SELECT ${COLUMNAS} FROM productos WHERE activo AND cooperativa_id = $1 ORDER BY id`,
      [cooperativaId],
    );
    res.json(rows.map(aProducto));
    return;
  }
  const { rows } = await pool.query<FilaProducto>(`SELECT ${COLUMNAS} FROM productos WHERE activo ORDER BY id`);
  res.json(rows.map(aProducto));
});

// GET /api/productos/:id
productosRouter.get('/:id', async (req, res) => {
  const id = idDeRuta(req.params.id, 'Producto');
  const { rows } = await pool.query<FilaProducto>(`SELECT ${COLUMNAS} FROM productos WHERE id = $1 AND activo`, [id]);
  const fila = rows[0];
  if (!fila) throw new ErrorHttp(404, 'Producto no encontrado');
  res.json(aProducto(fila));
});

// POST /api/productos (cooperativa). La cooperativa sale del usuario logueado, no del body.
productosRouter.post('/', requiereUsuario('cooperativa'), async (req, res) => {
  const datos = validarProducto(req.body, true);
  const { rows } = await pool.query<FilaProducto>(
    `INSERT INTO productos (cooperativa_id, nombre, descripcion, precio, stock)
     VALUES ($1, $2, $3, $4, $5) RETURNING ${COLUMNAS}`,
    [cooperativaActual(res), datos.nombre, datos.descripcion ?? null, datos.precio, datos.stock],
  );
  res.status(201).json(aProducto(rows[0]!));
});

// PUT /api/productos/:id (cooperativa dueña). Se pueden mandar solo los campos a cambiar.
productosRouter.put('/:id', requiereUsuario('cooperativa'), async (req, res) => {
  const id = idDeRuta(req.params.id, 'Producto');
  const datos = validarProducto(req.body, false);
  const { rows } = await pool.query<FilaProducto>(
    `UPDATE productos SET
       nombre      = COALESCE($1, nombre),
       descripcion = CASE WHEN $2::boolean THEN $3 ELSE descripcion END,
       precio      = COALESCE($4, precio),
       stock       = COALESCE($5, stock)
     WHERE id = $6 AND cooperativa_id = $7 AND activo
     RETURNING ${COLUMNAS}`,
    [
      datos.nombre ?? null,
      datos.descripcion !== undefined,
      datos.descripcion ?? null,
      datos.precio ?? null,
      datos.stock ?? null,
      id,
      cooperativaActual(res),
    ],
  );
  const fila = rows[0];
  // Si no es tuyo respondemos 404 igual que si no existiera (OWASP A01).
  if (!fila) throw new ErrorHttp(404, 'Producto no encontrado');
  res.json(aProducto(fila));
});

// DELETE /api/productos/:id (cooperativa dueña). Baja lógica.
productosRouter.delete('/:id', requiereUsuario('cooperativa'), async (req, res) => {
  const id = idDeRuta(req.params.id, 'Producto');
  const { rowCount } = await pool.query(
    'UPDATE productos SET activo = false WHERE id = $1 AND cooperativa_id = $2 AND activo',
    [id, cooperativaActual(res)],
  );
  if (rowCount === 0) throw new ErrorHttp(404, 'Producto no encontrado');
  res.json({ id });
});
