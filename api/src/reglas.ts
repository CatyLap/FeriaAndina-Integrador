// Reglas de negocio puras (sin base de datos), así se pueden testear fácil.
import { ErrorHttp } from './errores.js';
import type { EstadoPedido, ItemPedidoNuevo, ProductoNuevo } from './tipos.js';

export const ESTADOS: readonly EstadoPedido[] = ['recibido', 'preparado', 'entregado'];

export function esEstado(valor: unknown): valor is EstadoPedido {
  return typeof valor === 'string' && (ESTADOS as readonly string[]).includes(valor);
}

/** Devuelve el estado que sigue, o null si ya está entregado. */
export function siguienteEstado(actual: EstadoPedido): EstadoPedido | null {
  const i = ESTADOS.indexOf(actual);
  return ESTADOS[i + 1] ?? null;
}

/** Valida que el cambio sea exactamente al estado siguiente. Si no, tira 400. */
export function validarCambioDeEstado(actual: EstadoPedido, nuevo: unknown): EstadoPedido {
  if (!esEstado(nuevo)) {
    throw new ErrorHttp(400, `Estado inválido. Valores posibles: ${ESTADOS.join(', ')}`);
  }
  const siguiente = siguienteEstado(actual);
  if (siguiente === null) {
    throw new ErrorHttp(400, 'El pedido ya está entregado; no puede cambiar de estado');
  }
  if (nuevo !== siguiente) {
    throw new ErrorHttp(400, `El pedido está en ${actual}; el siguiente estado es ${siguiente}`);
  }
  return nuevo;
}

export function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor > 0;
}

/** Valida el body de POST /api/pedidos y junta productos repetidos. */
export function validarItems(body: unknown): ItemPedidoNuevo[] {
  const items: unknown = typeof body === 'object' && body !== null ? (body as Record<string, unknown>).items : undefined;
  if (!Array.isArray(items) || items.length === 0) {
    throw new ErrorHttp(400, 'El pedido tiene que tener al menos un producto');
  }
  const porProducto = new Map<number, number>();
  for (const item of items as unknown[]) {
    const it = (typeof item === 'object' && item !== null ? item : {}) as Record<string, unknown>;
    if (!esEnteroPositivo(it.productoId)) {
      throw new ErrorHttp(400, 'Cada item necesita un productoId válido');
    }
    if (!esEnteroPositivo(it.cantidad)) {
      throw new ErrorHttp(400, 'La cantidad tiene que ser un número entero mayor a 0');
    }
    porProducto.set(it.productoId, (porProducto.get(it.productoId) ?? 0) + it.cantidad);
  }
  return [...porProducto].map(([productoId, cantidad]) => ({ productoId, cantidad }));
}

/** Suma en centavos para no arrastrar errores de redondeo (0.1 + 0.2). */
export function calcularTotal(items: { cantidad: number; precioUnitario: number }[]): number {
  const centavos = items.reduce((suma, i) => suma + Math.round(i.precioUnitario * 100) * i.cantidad, 0);
  return centavos / 100;
}

/**
 * Valida el body de POST (completo = true) o PUT (completo = false, campos opcionales) de productos.
 * Devuelve solo los campos que vinieron.
 */
export function validarProducto(body: unknown, completo: boolean): Partial<ProductoNuevo> {
  const b = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>;
  const resultado: Partial<ProductoNuevo> = {};

  if (b.nombre !== undefined || completo) {
    if (typeof b.nombre !== 'string' || b.nombre.trim() === '') {
      throw new ErrorHttp(400, 'El nombre es obligatorio');
    }
    resultado.nombre = b.nombre.trim();
  }
  if (b.descripcion !== undefined) {
    if (b.descripcion !== null && typeof b.descripcion !== 'string') {
      throw new ErrorHttp(400, 'La descripción tiene que ser texto');
    }
    resultado.descripcion = b.descripcion;
  }
  if (b.precio !== undefined || completo) {
    if (typeof b.precio !== 'number' || !Number.isFinite(b.precio) || b.precio < 0) {
      throw new ErrorHttp(400, 'El precio debe ser un número mayor o igual a 0');
    }
    resultado.precio = b.precio;
  }
  if (b.stock !== undefined || completo) {
    if (typeof b.stock !== 'number' || !Number.isInteger(b.stock) || b.stock < 0) {
      throw new ErrorHttp(400, 'El stock debe ser un número entero mayor o igual a 0');
    }
    resultado.stock = b.stock;
  }
  if (!completo && Object.keys(resultado).length === 0) {
    throw new ErrorHttp(400, 'No hay campos para actualizar');
  }
  return resultado;
}

/** Convierte un parámetro de la URL (":id") en número; si no es válido, 404. */
export function idDeRuta(valor: unknown, que: string): number {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErrorHttp(404, `${que} no encontrado`);
  }
  return id;
}
