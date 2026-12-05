// Identificación simple del MVP: el front manda el id del usuario en el header X-Usuario-Id.
// NO es seguro (cualquiera puede cambiar el número). Ver "Mejoras a futuro" en el contrato.
import type { NextFunction, Request, Response } from 'express';
import { pool } from './db.js';
import { ErrorHttp } from './errores.js';
import type { Rol, Usuario } from './tipos.js';

interface FilaUsuario {
  id: number;
  nombre: string;
  rol: Rol;
  cooperativa_id: number | null;
}

export function aUsuario(f: FilaUsuario): Usuario {
  return { id: f.id, nombre: f.nombre, rol: f.rol, cooperativaId: f.cooperativa_id };
}

export async function buscarUsuario(id: number): Promise<Usuario | null> {
  const { rows } = await pool.query<FilaUsuario>(
    'SELECT id, nombre, rol, cooperativa_id FROM usuarios WHERE id = $1',
    [id],
  );
  const fila = rows[0];
  return fila ? aUsuario(fila) : null;
}

/** Middleware: exige un usuario logueado y, si se pasa, un rol. Lo deja en res.locals.usuario. */
export function requiereUsuario(rol?: Rol) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const id = Number(req.header('X-Usuario-Id'));
    if (!Number.isInteger(id) || id <= 0) {
      throw new ErrorHttp(401, 'Tenés que iniciar sesión');
    }
    const usuario = await buscarUsuario(id);
    if (!usuario) {
      throw new ErrorHttp(401, 'Tenés que iniciar sesión');
    }
    if (rol && usuario.rol !== rol) {
      throw new ErrorHttp(403, `Solo un usuario de rol ${rol} puede hacer esto`);
    }
    res.locals.usuario = usuario;
    next();
  };
}

/** Lee el usuario que dejó requiereUsuario. */
export function usuarioActual(res: Response): Usuario {
  const usuario: unknown = res.locals.usuario;
  if (!usuario) {
    throw new ErrorHttp(401, 'Tenés que iniciar sesión');
  }
  return usuario as Usuario;
}

/** Para rutas de cooperativa: devuelve su cooperativaId (siempre existe por el CHECK de la base). */
export function cooperativaActual(res: Response): number {
  const { cooperativaId } = usuarioActual(res);
  if (cooperativaId === null) {
    throw new ErrorHttp(403, 'Solo un usuario de rol cooperativa puede hacer esto');
  }
  return cooperativaId;
}
