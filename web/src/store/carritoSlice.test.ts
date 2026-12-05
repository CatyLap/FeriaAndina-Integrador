import { describe, expect, it } from 'vitest';
import type { Producto } from '../tipos';
import reducer, { agregar, cambiarCantidad, totalCarrito, vaciar } from './carritoSlice';

const cayote: Producto = { id: 1, cooperativaId: 1, nombre: 'Dulce de cayote', descripcion: null, precio: 3500, stock: 2 };
const quinoa: Producto = { id: 2, cooperativaId: 1, nombre: 'Quinoa', descripcion: null, precio: 4200, stock: 15 };
const poncho: Producto = { id: 4, cooperativaId: 2, nombre: 'Poncho', descripcion: null, precio: 85000, stock: 3 };

describe('carrito', () => {
  it('agrega y suma cantidades', () => {
    let e = reducer(undefined, agregar(cayote));
    e = reducer(e, agregar(cayote));
    e = reducer(e, agregar(quinoa));
    expect(e.items.map((i) => i.cantidad)).toEqual([2, 1]);
    expect(totalCarrito(e.items)).toBe(11200);
  });

  it('no deja pasar el stock', () => {
    let e = reducer(undefined, agregar(cayote));
    e = reducer(e, agregar(cayote));
    e = reducer(e, agregar(cayote));
    expect(e.items[0]!.cantidad).toBe(2);
    expect(e.aviso).toContain('No hay más stock');
  });

  it('no mezcla cooperativas', () => {
    let e = reducer(undefined, agregar(cayote));
    e = reducer(e, agregar(poncho));
    expect(e.items).toHaveLength(1);
    expect(e.aviso).toContain('una cooperativa');
  });

  it('cantidad 0 saca el producto y vaciar deja todo limpio', () => {
    let e = reducer(undefined, agregar(cayote));
    e = reducer(e, cambiarCantidad({ productoId: 1, cantidad: 0 }));
    expect(e.items).toEqual([]);
    e = reducer(reducer(e, agregar(quinoa)), vaciar());
    expect(e).toEqual({ items: [], aviso: null });
  });
});
