import { Router } from 'express';
import { pool } from '../db.js';
import { ErrorHttp } from '../errores.js';
import { cooperativaActual, requiereUsuario } from '../sesion.js';
import type { VentaPorMes, VentaPorProducto } from '../tipos.js';

export const ventasRouter = Router();

// GET /api/ventas?agrupar=producto|mes (cooperativa). Cuenta todos los pedidos, en cualquier estado.
ventasRouter.get('/', requiereUsuario('cooperativa'), async (req, res) => {
  const agrupar = req.query.agrupar;
  const cooperativaId = cooperativaActual(res);

  if (agrupar === 'producto') {
    const { rows } = await pool.query<{ producto_id: number; producto: string; unidades: string; total: string; total_entregado: string }>(
      `SELECT i.producto_id, pr.nombre AS producto,
              SUM(i.cantidad) AS unidades,
              SUM(i.cantidad * i.precio_unitario) AS total,
              COALESCE(SUM(i.cantidad * i.precio_unitario) FILTER (WHERE p.estado = 'entregado'), 0) AS total_entregado
       FROM pedidos p
       JOIN pedido_items i ON i.pedido_id = p.id
       JOIN productos pr ON pr.id = i.producto_id
       WHERE p.cooperativa_id = $1
       GROUP BY i.producto_id, pr.nombre
       ORDER BY total DESC`,
      [cooperativaId],
    );
    const ventas: VentaPorProducto[] = rows.map((f) => ({
      productoId: f.producto_id,
      producto: f.producto,
      unidades: Number(f.unidades),
      total: Number(f.total),
      totalEntregado: Number(f.total_entregado),
    }));
    res.json(ventas);
    return;
  }

  if (agrupar === 'mes') {
    const { rows } = await pool.query<{ mes: string; unidades: string; total: string; total_entregado: string }>(
      `SELECT to_char(p.creado_en, 'YYYY-MM') AS mes,
              SUM(i.cantidad) AS unidades,
              SUM(i.cantidad * i.precio_unitario) AS total,
              COALESCE(SUM(i.cantidad * i.precio_unitario) FILTER (WHERE p.estado = 'entregado'), 0) AS total_entregado
       FROM pedidos p
       JOIN pedido_items i ON i.pedido_id = p.id
       WHERE p.cooperativa_id = $1
       GROUP BY mes
       ORDER BY mes`,
      [cooperativaId],
    );
    const ventas: VentaPorMes[] = rows.map((f) => ({
      mes: f.mes,
      unidades: Number(f.unidades),
      total: Number(f.total),
      totalEntregado: Number(f.total_entregado),
    }));
    res.json(ventas);
    return;
  }

  throw new ErrorHttp(400, 'El parámetro agrupar tiene que ser producto o mes');
});
