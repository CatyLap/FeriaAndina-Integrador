// Tests de integración contra una base PostgreSQL de prueba.
// Solo corren si está definida TEST_DATABASE_URL (la base se borra y se recrea).
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Express } from 'express';

const urlTest = process.env.TEST_DATABASE_URL;

describe.skipIf(!urlTest)('API (integración)', () => {
  let app: Express;
  let cerrar: () => Promise<void>;

  beforeAll(async () => {
    process.env.DATABASE_URL = urlTest;
    const { resetearBase } = await import('../scripts/reset-db.js');
    await resetearBase(urlTest!);
    app = (await import('../src/app.js')).app;
    const { pool } = await import('../src/db.js');
    cerrar = () => pool.end();
  });

  afterAll(async () => {
    await cerrar?.();
  });

  const ROSA = '1'; // cooperativa 1
  const ELENA = '2'; // cooperativa 2
  const JUAN = '3'; // comprador

  it('GET /api/productos lista solo activos', async () => {
    const r = await request(app).get('/api/productos');
    expect(r.status).toBe(200);
    expect(r.body).toHaveLength(5);
    expect(r.body[0]).toEqual({ id: 1, cooperativaId: 1, nombre: 'Dulce de cayote', descripcion: 'Frasco 450 g', precio: 3500, stock: 20 });
  });

  it('POST /api/login', async () => {
    expect((await request(app).post('/api/login').send({ usuarioId: 1 })).body.rol).toBe('cooperativa');
    expect((await request(app).post('/api/login').send({ usuarioId: 99 })).status).toBe(404);
    expect((await request(app).post('/api/login').send({})).status).toBe(400);
  });

  it('un comprador no puede crear productos (403) y sin login es 401', async () => {
    const body = { nombre: 'x', precio: 1, stock: 1 };
    expect((await request(app).post('/api/productos').set('X-Usuario-Id', JUAN).send(body)).status).toBe(403);
    expect((await request(app).post('/api/productos').send(body)).status).toBe(401);
  });

  it('ABM de producto de la cooperativa', async () => {
    const alta = await request(app).post('/api/productos').set('X-Usuario-Id', ROSA)
      .send({ nombre: 'Mermelada de higo', descripcion: 'Frasco 400 g', precio: 3200, stock: 10 });
    expect(alta.status).toBe(201);
    expect(alta.body.cooperativaId).toBe(1);
    const id: number = alta.body.id;

    const edicion = await request(app).put(`/api/productos/${id}`).set('X-Usuario-Id', ROSA).send({ precio: 3300 });
    expect(edicion.body).toMatchObject({ precio: 3300, stock: 10 });

    // Otra cooperativa: 404, no revelamos que existe (A01)
    expect((await request(app).put(`/api/productos/${id}`).set('X-Usuario-Id', ELENA).send({ precio: 1 })).status).toBe(404);

    expect((await request(app).delete(`/api/productos/${id}`).set('X-Usuario-Id', ROSA)).body).toEqual({ id });
    expect((await request(app).get(`/api/productos/${id}`)).status).toBe(404);
  });

  it('POST /api/pedidos descuenta stock y calcula el total en el back', async () => {
    const r = await request(app).post('/api/pedidos').set('X-Usuario-Id', JUAN)
      .send({ items: [{ productoId: 1, cantidad: 2 }, { productoId: 2, cantidad: 1 }] });
    expect(r.status).toBe(201);
    expect(r.body).toMatchObject({ compradorId: 3, cooperativaId: 1, estado: 'recibido', total: 11200 });
    expect((await request(app).get('/api/productos/1')).body.stock).toBe(18);
  });

  it('sin stock → 409 y no descuenta nada (transacción)', async () => {
    const r = await request(app).post('/api/pedidos').set('X-Usuario-Id', JUAN)
      .send({ items: [{ productoId: 2, cantidad: 1 }, { productoId: 3, cantidad: 1 }] });
    expect(r.status).toBe(409);
    expect(r.body.error).toContain('Papa andina');
    expect((await request(app).get('/api/productos/2')).body.stock).toBe(14);
  });

  it('mezclar cooperativas → 400; producto inexistente → 404', async () => {
    const mezcla = await request(app).post('/api/pedidos').set('X-Usuario-Id', JUAN)
      .send({ items: [{ productoId: 1, cantidad: 1 }, { productoId: 4, cantidad: 1 }] });
    expect(mezcla.status).toBe(400);
    const inexistente = await request(app).post('/api/pedidos').set('X-Usuario-Id', JUAN)
      .send({ items: [{ productoId: 999, cantidad: 1 }] });
    expect(inexistente.status).toBe(404);
  });

  it('PATCH estado: avanza en orden, 400 si saltea, 404 si es de otra cooperativa', async () => {
    expect((await request(app).patch('/api/pedidos/2/estado').set('X-Usuario-Id', ROSA).send({ estado: 'entregado' })).status).toBe(400);
    expect((await request(app).patch('/api/pedidos/2/estado').set('X-Usuario-Id', ELENA).send({ estado: 'preparado' })).status).toBe(404);
    const ok = await request(app).patch('/api/pedidos/2/estado').set('X-Usuario-Id', ROSA).send({ estado: 'preparado' });
    expect(ok.body).toEqual({ id: 2, estado: 'preparado' });
  });

  it('GET /api/pedidos: cada uno ve los suyos', async () => {
    const deJuan = await request(app).get('/api/pedidos').set('X-Usuario-Id', JUAN);
    expect(deJuan.body.every((p: { compradorId: number }) => p.compradorId === 3)).toBe(true);
    const deElena = await request(app).get('/api/pedidos').set('X-Usuario-Id', ELENA);
    expect(deElena.body).toEqual([]);
  });

  it('GET /api/ventas por mes y por producto', async () => {
    const porMes = await request(app).get('/api/ventas?agrupar=mes').set('X-Usuario-Id', ROSA);
    expect(porMes.body[0]).toEqual({ mes: '2026-11', unidades: 3, total: 11200, totalEntregado: 11200 });
    const porProducto = await request(app).get('/api/ventas?agrupar=producto').set('X-Usuario-Id', ROSA);
    expect(porProducto.status).toBe(200);
    expect((await request(app).get('/api/ventas').set('X-Usuario-Id', ROSA)).status).toBe(400);
    expect((await request(app).get('/api/ventas?agrupar=mes').set('X-Usuario-Id', JUAN)).status).toBe(403);
  });
});
