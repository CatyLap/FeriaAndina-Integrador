import express, { type NextFunction, type Request, type Response } from 'express';
import { ErrorHttp } from './errores.js';
import { pedidosRouter } from './rutas/pedidos.js';
import { productosRouter } from './rutas/productos.js';
import { loginRouter, usuariosRouter } from './rutas/usuarios.js';
import { ventasRouter } from './rutas/ventas.js';

export const app = express();
app.use(express.json());

app.get('/api/salud', (_req, res) => {
  res.json({ ok: true });
});
app.use('/api/usuarios', usuariosRouter);
app.use('/api/login', loginRouter);
app.use('/api/productos', productosRouter);
app.use('/api/pedidos', pedidosRouter);
app.use('/api/ventas', ventasRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejador único de errores: siempre { "error": "..." }.
// Nunca devolvemos error.message ni el stack de un error inesperado (lección del code review).
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof ErrorHttp) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  if (error instanceof SyntaxError) {
    res.status(400).json({ error: 'El cuerpo del pedido no es un JSON válido' });
    return;
  }
  console.error(error);
  res.status(500).json({ error: 'Error interno del servidor' });
});
