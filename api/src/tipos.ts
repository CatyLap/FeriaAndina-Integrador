// Copia de docs/api-contract.md, sección 3. Mantener igual a web/src/tipos.ts.
export type Rol = 'cooperativa' | 'comprador';

export type EstadoPedido = 'recibido' | 'preparado' | 'entregado';

export interface Usuario {
  id: number;
  nombre: string;
  rol: Rol;
  cooperativaId: number | null;
}

export interface Producto {
  id: number;
  cooperativaId: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
}

export type ProductoNuevo = Omit<Producto, 'id' | 'cooperativaId'>;

export interface ItemPedidoNuevo {
  productoId: number;
  cantidad: number;
}

export interface ItemPedido extends ItemPedidoNuevo {
  nombre: string;
  precioUnitario: number;
}

export interface Pedido {
  id: number;
  compradorId: number;
  cooperativaId: number;
  estado: EstadoPedido;
  total: number;
  creadoEn: string; // ISO 8601
  items: ItemPedido[];
}

export interface VentaPorProducto {
  productoId: number;
  producto: string;
  unidades: number;
  total: number;
  totalEntregado?: number;
}

export interface VentaPorMes {
  mes: string; // 'YYYY-MM'
  unidades: number;
  total: number;
  totalEntregado?: number;
}

export interface RespuestaError {
  error: string;
}
