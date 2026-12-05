# Bitácora del uso de IA

Registro de las decisiones importantes en las que intervino la IA (Claude): qué se pidió, qué propuso, qué hicimos con eso (**veredicto**) y **cómo lo verificamos**.

Veredictos: ✅ aceptado · ✏️ aceptado con cambios · ❌ descartado

| # | Fecha | Qué le pedimos | Qué propuso la IA | Veredicto | Cómo lo verificamos |
|---|---|---|---|---|---|
| 1 | 02/12 | Contrato de API para los 5 RF | Endpoints con prefijo `/api`, error único `{ error }`, tipos TS compartidos | ✏️ Aceptado con cambios: en equipo decidimos login sin contraseña, un pedido = una cooperativa, baja lógica y estados solo hacia adelante (8 decisiones) | Lo leímos las tres y quedó como `docs/api-contract.md` v1.0 |
| 2 | 02/12 | Esqueleto del MVP (api + web + schema + seed + tests + CI) | Código completo de los 5 RF | ✏️ Aceptado con cambios | Lo corrimos de punta a punta en Windows (comprador hace un pedido → cooperativa lo prepara → aparece en ventas). CI en verde al primer push (31 s) |
| 3 | 02/12 | Usar como base un prototipo anterior (zip "Huellitics", de una tienda de mascotas) | Tomarlo solo como modelo visual (colores y menú lateral) | ✏️ Aceptado con cambios: descartamos su contenido y su lógica, que eran de otro dominio | Las pantallas del MVP usan solo el estilo |
| 4 | 02/12 | Partir del `schema.sql` de la clase 2 | Mantener las columnas en inglés (`quantity`, `unit_price`) | ❌ Descartado: contradice la regla de nombres en español del `AGENTS.md`. Se rehízo en español (`cantidad`, `precio_unitario`) | `database/schema.sql` actual y `npm run db:reset` sin errores |
| 5 | 02/12 | Panel de ventas | Gráficos en el front | ❌ Descartado por tiempo: quedó una tabla con `GROUP BY` | Test de integración "GET /api/ventas por mes y por producto" |
| 6 | 02/12 | Manejo de errores 500 | Manejador único con mensaje genérico | ✅ Aceptado. Viene del code review de la clase 4, donde la IA encontró `error.message` en un 500 y un `.env` commiteado en el código de un compañero | Leímos `api/src/app.ts`: el 500 nunca usa `error.message`. `.env` en `.gitignore` y el historial sin `.env` |
| 7 | 02/12 | Control de acceso de las cooperativas | `WHERE ... AND cooperativa_id = $n` y 404 si no es suyo (OWASP A01) | ✅ Aceptado | Test de integración "404 si es de otra cooperativa" |
| 8 | 02/12 | Tareas para el jueves | Lista de mejoras de código por rol (sesión en `localStorage`, `GET /api/cooperativas`, ESLint, gráfico) | ❌ Descartado por tiempo: priorizamos entender el código de cada rol, ensayar la demo y armar la presentación | Las mejoras quedaron en "Qué mejoraríamos" del README |
| 9 | 04/12 | Subir los entregables finales | Agregarlos al repo que ya teníamos, en un solo commit | ❌ Descartado: preferimos un repo nuevo armado por partes para que se vea la participación de cada una | Historial del repo: commits de Caty (base y front), Ari (API) y Mari (tests, CI y docs) |
| 10 | 04/12 | Documentación de entrega (OpenAPI, CHANGELOG, plan, cheatsheet, skills) | Archivos generados a partir del código real | ✏️ Aceptado con cambios: hubo que ajustar README, CHANGELOG y una skill al pasar al repo nuevo | `docs/openapi.yaml` validado con `openapi-spec-validator`; repo armado con lint y tests en verde |

## Qué hizo cada una el jueves 03/12

- **Ari (back):** repasó la API para poder explicarla en la demo: la transacción del pedido y por qué el precio sale de la base.
- **Caty (front):** repasó el carrito con Redux y armó, con IA, la presentación de la demo (12 diapositivas con guion en las notas).
- **Mari (calidad):** revisó los tests y el CI, y preparó la parte de calidad de la demo.

## Errores típicos de la IA que encontramos

- Devolver `error.message` en un 500 y commitear `.env` (code review de la clase 4).
- Rutas que modifican sin chequear de quién es el recurso (falta `AND cooperativa_id`).
- Generar más código del que podíamos revisar en el tiempo que teníamos: el MVP completo salió en una noche y nos llevó tiempo entenderlo para poder defenderlo.

## Reflexión del equipo

- **¿Qué decisión técnica volveríamos a tomar igual?** Acordar el contrato de API antes de escribir código: después cada rol trabajó por su lado sin pisarse.
- **¿Cuál cambiaríamos?** Subir el trabajo al repo del equipo apenas se hace, con commits de cada una. Lo del jueves no se pusheó y el viernes tuvimos que rearmar el repo.
- **¿En qué tarea la IA nos ahorró más tiempo?** En el MVP: 2 h con IA contra un mínimo de 2 días de 8 h sin IA.
- **¿En cuál nos hizo perder tiempo?** No sentimos que nos haya hecho perder tiempo. Lo más lento fue entender código que no escribimos nosotras y resolver problemas de Git y de carpetas.
- **¿Qué nos llevaríamos a un equipo real?** El contrato primero, un `AGENTS.md` con las reglas, revisar todo lo que genera la IA con tests y CI, y anotar las decisiones en una bitácora.
