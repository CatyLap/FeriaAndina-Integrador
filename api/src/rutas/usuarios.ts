import { Router } from 'express';
import { pool } from '../db.js';
import { ErrorHttp } from '../errores.js';
import { esEnteroPositivo } from '../reglas.js';
import { aUsuario, buscarUsuario } from '../sesion.js';
import type { Rol } from '../tipos.js';

export const usuariosRouter = Router();
export const loginRouter = Router();

// GET /api/usuarios: lista para el selector "Entrar como…"
usuariosRouter.get('/', async (_req, res) => {
  const { rows } = await pool.query<{ id: number; nombre: string; rol: Rol; cooperativa_id: number | null }>(
    'SELECT id, nombre, rol, cooperativa_id FROM usuarios ORDER BY id',
  );
  res.json(rows.map(aUsuario));
});

// POST /api/login  body: { usuarioId }
loginRouter.post('/', async (req, res) => {
  const usuarioId: unknown = (req.body as Record<string, unknown> | undefined)?.usuarioId;
  if (!esEnteroPositivo(usuarioId)) {
    throw new ErrorHttp(400, 'Falta usuarioId');
  }
  const usuario = await buscarUsuario(usuarioId);
  if (!usuario) {
    throw new ErrorHttp(404, 'Usuario no encontrado');
  }
  res.json(usuario);
});
