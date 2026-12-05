import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Producto } from '../tipos';

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

export interface EstadoCarrito {
  items: ItemCarrito[];
  aviso: string | null;
}

const estadoInicial: EstadoCarrito = { items: [], aviso: null };

const carritoSlice = createSlice({
  name: 'carrito',
  initialState: estadoInicial,
  reducers: {
    agregar(estado, accion: PayloadAction<Producto>) {
      const producto = accion.payload;
      estado.aviso = null;
      // Regla del contrato: un pedido es de una sola cooperativa.
      const otra = estado.items.find((i) => i.producto.cooperativaId !== producto.cooperativaId);
      if (otra) {
        estado.aviso = 'Un pedido solo puede tener productos de una cooperativa. Confirmá o vaciá el carrito primero.';
        return;
      }
      const existente = estado.items.find((i) => i.producto.id === producto.id);
      const cantidadActual = existente?.cantidad ?? 0;
      if (cantidadActual + 1 > producto.stock) {
        estado.aviso = `No hay más stock de ${producto.nombre}`;
        return;
      }
      if (existente) existente.cantidad += 1;
      else estado.items.push({ producto, cantidad: 1 });
    },
    cambiarCantidad(estado, accion: PayloadAction<{ productoId: number; cantidad: number }>) {
      const { productoId, cantidad } = accion.payload;
      estado.aviso = null;
      const item = estado.items.find((i) => i.producto.id === productoId);
      if (!item) return;
      if (cantidad <= 0) {
        estado.items = estado.items.filter((i) => i.producto.id !== productoId);
        return;
      }
      item.cantidad = Math.min(cantidad, item.producto.stock);
    },
    vaciar(estado) {
      estado.items = [];
      estado.aviso = null;
    },
  },
});

/** Total en centavos para evitar errores de redondeo. Es solo para mostrar: el back calcula el real. */
export function totalCarrito(items: ItemCarrito[]): number {
  return items.reduce((s, i) => s + Math.round(i.producto.precio * 100) * i.cantidad, 0) / 100;
}

export const { agregar, cambiarCantidad, vaciar } = carritoSlice.actions;
export default carritoSlice.reducer;
