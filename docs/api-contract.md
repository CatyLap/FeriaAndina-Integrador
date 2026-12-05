# Contrato de la API y base de datos · Feria Andina (v1.0, acordado el 02/12)

> Versión 1.0, acordada por los tres el 02/12. Va a `docs/api-contract.md` en el repo del equipo. Cualquier cambio se avisa a los tres antes de tocar el código.

## Resumen para el equipo

1. Este archivo es el "formulario común" entre la pantalla (front) y el servidor (back): qué se pide, con qué nombres y qué se contesta.
2. Todos los nombres van en español (`precio`, `stock`, `cantidad`), como dice el AGENTS.md del curso.
3. Hay dos roles: **cooperativa** (carga productos, mueve pedidos, ve ventas) y **comprador** (ve el catálogo y hace pedidos).
4. El login es simple a propósito: elegís un usuario precargado y no hay contraseña. Alcanza para la demo del viernes.
5. Si algo de este archivo cambia, se avisa a los tres antes de tocar el código.

## Decisiones tomadas

- ✅ **Login sin contraseña:** pantalla "Entrar como…" con un selector de usuarios precargados en la base. Es una simplificación consciente para el MVP.
- ✅ **Cada pedido es de una sola cooperativa:** como una factura, va a un solo proveedor. Si el comprador quiere productos de dos cooperativas, hace dos pedidos. Si el carrito mezcla cooperativas → 400.
- ✅ **Panel de ventas:** cuenta **todos los pedidos confirmados**, sin importar el estado (así aparecen números apenas alguien compra). Opcional: una columna `entregadas` aparte, con lo que ya se entregó (como "facturado" vs. "cobrado").

- ✅ **El comprador ve sus pedidos:** `GET /api/pedidos` devuelve solo los del comprador logueado (la cooperativa ve los de su cooperativa).
- ✅ **Baja lógica de productos:** `DELETE` marca `activo = false`; no se borra la fila, así los pedidos viejos no se rompen.
- ✅ **Los estados solo avanzan en orden:** `recibido → preparado → entregado`. Saltear o retroceder (por ejemplo, de `entregado` a `recibido`) → 400.
- ✅ **Formato de error único:** siempre `{ "error": "mensaje para mostrar" }`, así el front muestra cualquier error de la misma forma.
- ✅ **Puertos y prefijo:** API en `http://localhost:3000`, front (Vite) en `http://localhost:5173`, y **todas las rutas de la API empiezan con `/api`** (ver "Configuración del front" en la sección 2).

> ⚠ **Cambio respecto a `database/schema.sql`**: el schema actual usa nombres en inglés (`quantity`, `unit_price`). Este contrato lo reemplaza por nombres en español (`cantidad`, `precio_unitario`) para cumplir el AGENTS.md.

---

## 1. Base de datos (PostgreSQL)

```sql
CREATE TABLE cooperativas (
  id      SERIAL PRIMARY KEY,
  nombre  TEXT NOT NULL
);

CREATE TABLE usuarios (
  id              SERIAL PRIMARY KEY,
  nombre          TEXT NOT NULL,
  rol             TEXT NOT NULL CHECK (rol IN ('cooperativa', 'comprador')),
  cooperativa_id  INTEGER REFERENCES cooperativas(id),
  -- un usuario de rol cooperativa tiene que tener cooperativa; un comprador no
  CHECK ((rol = 'cooperativa') = (cooperativa_id IS NOT NULL))
);

CREATE TABLE productos (
  id              SERIAL PRIMARY KEY,
  cooperativa_id  INTEGER NOT NULL REFERENCES cooperativas(id),
  nombre          TEXT NOT NULL,
  descripcion     TEXT,
  precio          NUMERIC(12,2) NOT NULL CHECK (precio >= 0),
  stock           INTEGER NOT NULL CHECK (stock >= 0),
  activo          BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE pedidos (
  id              SERIAL PRIMARY KEY,
  comprador_id    INTEGER NOT NULL REFERENCES usuarios(id),
  cooperativa_id  INTEGER NOT NULL REFERENCES cooperativas(id),
  estado          TEXT NOT NULL DEFAULT 'recibido'
                  CHECK (estado IN ('recibido', 'preparado', 'entregado')),
  total           NUMERIC(12,2) NOT NULL CHECK (total >= 0),
  creado_en       TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE pedido_items (
  id               SERIAL PRIMARY KEY,
  pedido_id        INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id      INTEGER NOT NULL REFERENCES productos(id),
  cantidad         INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario  NUMERIC(12,2) NOT NULL CHECK (precio_unitario >= 0)
);
```

`precio_unitario` guarda el precio **del momento de la compra**. Si mañana cambia el precio del producto, el pedido viejo no cambia (como una factura ya emitida).

### Seed (datos de prueba)

```sql
INSERT INTO cooperativas (nombre) VALUES
  ('Manos de la Quebrada'),
  ('Tejedoras de la Puna');

INSERT INTO usuarios (nombre, rol, cooperativa_id) VALUES
  ('Rosa (Manos de la Quebrada)', 'cooperativa', 1),
  ('Elena (Tejedoras de la Puna)', 'cooperativa', 2),
  ('Juan Comprador', 'comprador', NULL),
  ('Ana Compradora', 'comprador', NULL);

INSERT INTO productos (cooperativa_id, nombre, descripcion, precio, stock) VALUES
  (1, 'Dulce de cayote', 'Frasco 450 g', 3500.00, 20),
  (1, 'Quinoa orgánica', 'Bolsa 1 kg', 4200.00, 15),
  (1, 'Papa andina', 'Bolsa 2 kg, variedades', 2800.00, 0),
  (2, 'Poncho de llama', 'Tejido en telar', 85000.00, 3),
  (2, 'Medias de llama', 'Talle único', 9000.00, 12);

-- Pedidos de ejemplo para que el panel de ventas tenga datos
INSERT INTO pedidos (comprador_id, cooperativa_id, estado, total, creado_en) VALUES
  (3, 1, 'entregado', 11200.00, '2026-11-15 10:00'),
  (4, 1, 'recibido',   4200.00, '2026-12-01 18:30');

INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario) VALUES
  (1, 1, 2, 3500.00),
  (1, 2, 1, 4200.00),
  (2, 2, 1, 4200.00);
```

---

## 2. Endpoints

### Reglas generales

- **Identificación (simplificación del MVP):** después del login, el front manda el id del usuario en el header `X-Usuario-Id` en cada pedido. **No es seguro** (cualquiera puede cambiar el número); lo usamos solo para la demo. En una versión real va con contraseña + token (JWT o sesión).
- JSON en español. Montos como número (`3500`), fechas en ISO (`"2026-12-01T18:30:00Z"`).
- Errores siempre con el formato `{ "error": "mensaje para mostrar" }`. **Nunca** se devuelve `error.message` ni el stack de un 500 (lección del code review).
- Las consultas SQL van **siempre parametrizadas** (`$1`, `$2`), nunca con `${}`.

| Código | Cuándo |
|---|---|
| 200 | OK (lectura o modificación) |
| 201 | Se creó algo (producto, pedido) |
| 400 | Datos inválidos (falta un campo, precio negativo, cantidad 0, estado que no existe) |
| 401 | Falta `X-Usuario-Id` o no existe ese usuario |
| 403 | El rol no puede hacer eso (un comprador quiere crear un producto) |
| 404 | No existe, **o existe pero no es tuyo** (no revelamos que existe) |
| 409 | Conflicto con el estado actual: no hay stock suficiente |

### Configuración del front (proxy de Vite)

El front llama siempre a rutas relativas (`fetch('/api/productos')`), nunca a `http://localhost:3000`. En desarrollo, Vite reenvía todo lo que empieza con `/api` a la API, así no hay problemas de CORS:

```ts
// web/vite.config.ts
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
```

En la API, las rutas se montan con el prefijo: `app.use('/api/productos', productosRouter)`, etc.

### Tabla resumen

| Método | Ruta | Quién | Respuestas |
|---|---|---|---|
| GET | `/api/usuarios` | todos (sin login) | 200 |
| POST | `/api/login` | todos (sin login) | 200, 400, 404 |
| GET | `/api/productos` | todos | 200 |
| GET | `/api/productos/:id` | todos | 200, 404 |
| POST | `/api/productos` | cooperativa | 201, 400, 401, 403 |
| PUT | `/api/productos/:id` | cooperativa (dueña) | 200, 400, 401, 403, 404 |
| DELETE | `/api/productos/:id` | cooperativa (dueña) | 200, 401, 403, 404 |
| POST | `/api/pedidos` | comprador | 201, 400, 401, 403, 404, 409 |
| GET | `/api/pedidos` | ambos (cada uno ve los suyos) | 200, 401 |
| PATCH | `/api/pedidos/:id/estado` | cooperativa (dueña) | 200, 400, 401, 403, 404 |
| GET | `/api/ventas?agrupar=producto\|mes` | cooperativa | 200, 400, 401, 403 |

### Detalle

#### `GET /api/usuarios` — para el selector del login
```json
// 200
[
  { "id": 1, "nombre": "Rosa (Manos de la Quebrada)", "rol": "cooperativa", "cooperativaId": 1 },
  { "id": 3, "nombre": "Juan Comprador", "rol": "comprador", "cooperativaId": null }
]
```

#### `POST /api/login`
```json
// body
{ "usuarioId": 1 }
// 200
{ "id": 1, "nombre": "Rosa (Manos de la Quebrada)", "rol": "cooperativa", "cooperativaId": 1 }
// 404
{ "error": "Usuario no encontrado" }
```
El front guarda el usuario (en Redux) y desde ahí manda `X-Usuario-Id: 1`.

#### `GET /api/productos`
Devuelve solo `activo = true`. Filtro opcional: `?cooperativaId=1`.
```json
// 200
[
  { "id": 1, "cooperativaId": 1, "nombre": "Dulce de cayote", "descripcion": "Frasco 450 g", "precio": 3500, "stock": 20 }
]
```

#### `POST /api/productos` (cooperativa)
La `cooperativaId` sale del usuario logueado, **no del body**.
```json
// body
{ "nombre": "Mermelada de higo", "descripcion": "Frasco 400 g", "precio": 3200, "stock": 10 }
// 201
{ "id": 6, "cooperativaId": 1, "nombre": "Mermelada de higo", "descripcion": "Frasco 400 g", "precio": 3200, "stock": 10 }
// 400
{ "error": "El precio debe ser un número mayor o igual a 0" }
```

#### `PUT /api/productos/:id` (cooperativa dueña)
Mismo body que el POST (se pueden mandar solo los campos a cambiar). SQL: `WHERE id = $1 AND cooperativa_id = $2`. Si no actualiza ninguna fila → **404**.

#### `DELETE /api/productos/:id` (cooperativa dueña)
Baja lógica (`activo = false`). 200 con `{ "id": 6 }`; 404 si no existe o no es tuyo.

#### `POST /api/pedidos` (comprador)
```json
// body
{ "items": [ { "productoId": 1, "cantidad": 2 }, { "productoId": 2, "cantidad": 1 } ] }
// 201
{
  "id": 3, "compradorId": 3, "cooperativaId": 1, "estado": "recibido", "total": 11200,
  "creadoEn": "2026-12-02T21:40:00Z",
  "items": [
    { "productoId": 1, "nombre": "Dulce de cayote", "cantidad": 2, "precioUnitario": 3500 },
    { "productoId": 2, "nombre": "Quinoa orgánica", "cantidad": 1, "precioUnitario": 4200 }
  ]
}
// 400: items vacío, cantidad <= 0, productos de distintas cooperativas
// 404: un productoId no existe o está inactivo
// 409
{ "error": "No hay stock suficiente de 'Dulce de cayote' (quedan 1)" }
```
**Todo en una transacción** (`BEGIN` … `COMMIT`, `ROLLBACK` si algo falla):
1. Por cada item: `UPDATE productos SET stock = stock - $1 WHERE id = $2 AND stock >= $1 RETURNING precio`. Si no devuelve fila → `ROLLBACK` y **409**.
2. El precio y el total los calcula el **back** con el precio de la base (nunca el que manda el front).
3. Insertar `pedidos` y `pedido_items`, `COMMIT`.

#### `GET /api/pedidos`
Cooperativa: los pedidos de su cooperativa. Comprador: los suyos. Filtro opcional `?estado=recibido`. Misma forma que la respuesta del POST, en una lista.

#### `PATCH /api/pedidos/:id/estado` (cooperativa dueña)
```json
// body
{ "estado": "preparado" }
// 200
{ "id": 3, "estado": "preparado" }
// 400
{ "error": "Estado inválido. Valores posibles: recibido, preparado, entregado" }
// 404
{ "error": "Pedido no encontrado" }
```
Solo se puede avanzar al estado siguiente (`recibido → preparado → entregado`); si no → 400 `{ "error": "El pedido está en recibido; el siguiente estado es preparado" }`.

SQL: `UPDATE pedidos SET estado = $1 WHERE id = $2 AND cooperativa_id = $3`. Si el pedido es de **otra** cooperativa, responde **404** igual que si no existiera (control de acceso, OWASP A01).

#### `GET /api/ventas?agrupar=producto|mes` (cooperativa)
Solo de su cooperativa. Cuenta **todos** los pedidos, en cualquier estado. El campo `totalEntregado` es **opcional** (solo si llegan): suma lo que está en estado `entregado`.
```json
// ?agrupar=producto → 200
[ { "productoId": 2, "producto": "Quinoa orgánica", "unidades": 2, "total": 8400, "totalEntregado": 4200 } ]
// ?agrupar=mes → 200
[ { "mes": "2026-11", "unidades": 3, "total": 11200, "totalEntregado": 11200 }, { "mes": "2026-12", "unidades": 1, "total": 4200, "totalEntregado": 0 } ]
// 400 si agrupar falta o no es producto/mes
```
SQL de referencia (por mes): `SELECT to_char(p.creado_en, 'YYYY-MM') AS mes, SUM(i.cantidad) AS unidades, SUM(i.cantidad * i.precio_unitario) AS total FROM pedidos p JOIN pedido_items i ON i.pedido_id = p.id WHERE p.cooperativa_id = $1 GROUP BY mes ORDER BY mes`.

> Ojo: PostgreSQL devuelve `NUMERIC` y `SUM` como **texto** en Node (`"8400.00"`). El back los convierte con `Number(...)` antes de responder.

---

## 3. Tipos compartidos (TypeScript)

Copiar igual en `web/src/tipos.ts` y `api/src/tipos.ts` (o una carpeta compartida).

```ts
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
  totalEntregado?: number; // opcional
}

export interface VentaPorMes {
  mes: string; // 'YYYY-MM'
  unidades: number;
  total: number;
  totalEntregado?: number; // opcional
}

export interface RespuestaError {
  error: string;
}
```

**Convención de nombres:** en la base, `snake_case` (`cooperativa_id`); en el JSON y en TypeScript, `camelCase` (`cooperativaId`). El back hace la conversión al armar la respuesta.

---

## 4. Mejoras a futuro (fuera del MVP)

Lo dejamos afuera a propósito para llegar al viernes. Va también al README, en "Qué mejoraríamos con más tiempo".

- **Login real:** contraseñas guardadas con hash (bcrypt) y token (JWT o sesión) en lugar del header `X-Usuario-Id`, que cualquiera puede cambiar.
- **Pedidos de varias cooperativas a la vez:** un carrito único que se divide en sub-pedidos, uno por cooperativa, cada uno con su propio estado.
- **Panel separado de facturado / entregado / cobrado:** registrar pagos y ver lo pendiente de cobro.
- **Gráficos en el panel** (barras por mes, ranking de productos) en lugar de solo tablas.
- **Cancelar pedidos** y devolver el stock automáticamente.
- **Historial de estados:** quién cambió el pedido y cuándo.
- **Alerta de stock bajo** para la cooperativa.
- **Fotos de los productos** y categorías / búsqueda en el catálogo.
- **Paginación** en `/api/productos` y `/api/pedidos` cuando haya muchos datos.
- **Avisos al comprador** (por WhatsApp o mail) cuando cambia el estado de su pedido.
