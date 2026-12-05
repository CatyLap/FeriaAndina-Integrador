-- Feria Andina · schema según docs/api-contract.md (v1.0)
-- Borra todo y vuelve a crear (solo para desarrollo).
DROP TABLE IF EXISTS pedido_items, pedidos, productos, usuarios, cooperativas CASCADE;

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
