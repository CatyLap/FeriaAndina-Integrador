# Bitácora del uso de IA

Registro de las decisiones importantes en las que intervino la IA: qué se pidió, qué propuso, qué hicimos con eso (**veredicto**) y **cómo lo verificamos**.

Veredictos: ✅ aceptado · ✏️ aceptado con cambios · ❌ descartado

> ⚠️ COMPLETAR (borrar esta línea al terminar): las filas marcadas con `COMPLETAR` las tiene que llenar el equipo con lo que realmente pasó. No inventar.

| # | Fecha | Quién | Herramienta | Qué le pedimos | Qué propuso | Veredicto | Cómo lo verificamos |
|---|---|---|---|---|---|---|---|
| 1 | 02/12 | Equipo | Claude | Contrato de API para los 5 RF | Endpoints con prefijo `/api`, error único `{ error }`, tipos TS compartidos | ✏️ Aceptado con cambios: decidimos en equipo login sin contraseña, un pedido = una cooperativa, baja lógica y estados solo hacia adelante | Lo leímos los tres y quedó como `docs/api-contract.md` v1.0 |
| 2 | 02/12 | Equipo | Claude | Esqueleto del MVP (api + web + schema + seed + tests + CI) | Código completo de los 5 RF | ✏️ Aceptado con cambios: usamos un prototipo HTML propio como modelo visual | Lo corrimos de punta a punta: pedido de comprador → cooperativa lo prepara → aparece en ventas. CI en verde en GitHub Actions (31 s) |
| 3 | 02/12 | Equipo | Claude | Partir del `schema.sql` de la clase 2 | Mantener las columnas en inglés (`quantity`, `unit_price`) | ❌ Descartado: contradice la regla de nombres de dominio en español del AGENTS.md. Se rehízo el schema en español (`cantidad`, `precio_unitario`) | `database/schema.sql` actual y `npm run db:reset` sin errores |
| 3b | 02/12 | Equipo | Claude | Panel de ventas con gráficos | Gráficos en el front | ❌ Descartado por tiempo: quedó una tabla con `GROUP BY` (recorte del plan) | Test de integración "GET /api/ventas por mes y por producto" |
| 4 | 02/12 | Equipo | Claude | Manejo de errores 500 | Manejador único que responde un mensaje genérico | ✅ Aceptado. Viene de la lección del code review de la clase 4: el código revisado devolvía `error.message` en el 500 | Leímos `api/src/app.ts`: el 500 nunca usa `error.message` |
| 5 | 02/12 | Equipo | Claude | Control de acceso de las cooperativas | `WHERE ... AND cooperativa_id = $n` y 404 si no es suyo (OWASP A01) | ✅ Aceptado | Test de integración "404 si es de otra cooperativa" |
| 6 | 02/12 | Equipo | Claude | Manejo de credenciales | `.env` en `.gitignore` y `.env.example` en el repo | ✅ Aceptado | Revisamos que el repo y su historial no tengan `.env` |
| 7 | COMPLETAR | COMPLETAR | COMPLETAR | COMPLETAR (algo que hayan pedido el jueves) | COMPLETAR | COMPLETAR | COMPLETAR |
| 8 | COMPLETAR | COMPLETAR | COMPLETAR | COMPLETAR (una sugerencia de la IA que descartaron y por qué) | COMPLETAR | ❌ | COMPLETAR |

## Errores típicos de la IA que encontramos

- Devolver `error.message` en un 500 (filtra detalles internos). Lo vimos en el code review de la clase 4.
- Commitear `.env` con credenciales (también visto en el code review de la clase 4).
- Rutas que modifican sin chequear de quién es el recurso (falta `AND cooperativa_id`).
- COMPLETAR: alguno que les haya pasado a ustedes el jueves.

## Reflexión del equipo

- **¿Qué decisión técnica volveríamos a tomar igual?** COMPLETAR (sugerencia: acordar el contrato antes de escribir código).
- **¿Cuál cambiaríamos?** COMPLETAR
- **¿En qué tarea la IA nos ahorró más tiempo? ¿En cuál nos hizo perderlo?** COMPLETAR (ver `docs/impacto.md`)
- **¿Qué nos llevaríamos a un equipo real?** COMPLETAR
