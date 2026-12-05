-- Datos de prueba (docs/api-contract.md, sección 1)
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
