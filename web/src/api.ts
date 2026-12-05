// Cliente de la API. Siempre rutas relativas (/api/...): el proxy de Vite las manda a la API.
import type { Pedido, Producto, ProductoNuevo, ItemPedidoNuevo, EstadoPedido, Usuario, VentaPorMes, VentaPorProducto } from './tipos';

let usuarioId: number | null = null;

/** La llama main.tsx cada vez que cambia la sesión. */
export function fijarUsuarioId(id: number | null): void {
  usuarioId = id;
}

async function pedir<T>(ruta: string, metodo = 'GET', body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (usuarioId !== null) headers['X-Usuario-Id'] = String(usuarioId);

  let respuesta: Response;
  try {
    respuesta = await fetch(`/api${ruta}`, { method: metodo, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new Error('No hay conexión con la API. ¿Está corriendo npm run dev en /api?');
  }
  const datos: unknown = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    const mensaje = (datos as { error?: unknown } | null)?.error;
    throw new Error(typeof mensaje === 'string' ? mensaje : `Error ${respuesta.status}`);
  }
  return datos as T;
}

export const api = {
  usuarios: () => pedir<Usuario[]>('/usuarios'),
  login: (id: number) => pedir<Usuario>('/login', 'POST', { usuarioId: id }),
  productos: () => pedir<Producto[]>('/productos'),
  crearProducto: (p: ProductoNuevo) => pedir<Producto>('/productos', 'POST', p),
  editarProducto: (id: number, p: Partial<ProductoNuevo>) => pedir<Producto>(`/productos/${id}`, 'PUT', p),
  borrarProducto: (id: number) => pedir<{ id: number }>(`/productos/${id}`, 'DELETE'),
  pedidos: () => pedir<Pedido[]>('/pedidos'),
  crearPedido: (items: ItemPedidoNuevo[]) => pedir<Pedido>('/pedidos', 'POST', { items }),
  cambiarEstado: (id: number, estado: EstadoPedido) => pedir<{ id: number; estado: EstadoPedido }>(`/pedidos/${id}/estado`, 'PATCH', { estado }),
  ventasPorProducto: () => pedir<VentaPorProducto[]>('/ventas?agrupar=producto'),
  ventasPorMes: () => pedir<VentaPorMes[]>('/ventas?agrupar=mes'),
};
