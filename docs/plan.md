# Plan del proyecto integrador · Feria Andina

## Objetivo

Entregar en equipo un MVP de Feria Andina desarrollado con IA en todo el ciclo (contrato, código, tests, CI, documentación), y documentar las decisiones y el impacto de la IA.

## Equipo y roles

| Persona | Rol | Responsable de |
|---|---|---|
| Ari | Back | `api/`: endpoints, transacción de pedidos, errores, tests de integración |
| Caty | Front | `web/`: pantallas, Redux (carrito y sesión), uso en celular |
| Mari | Calidad (QA) | tests y casos borde, CI, README verificado en carpeta limpia, bitácora |

## Alcance (requerimientos funcionales)

| RF | Descripción | Endpoints | Pantallas |
|---|---|---|---|
| RF1 | Ingresar como cooperativa o comprador | `GET /api/usuarios`, `POST /api/login` | `Login` |
| RF2 | Ver catálogo y armar carrito | `GET /api/productos` | `Catalogo`, `Carrito` |
| RF3 | Confirmar pedido y ver mis pedidos | `POST /api/pedidos`, `GET /api/pedidos` | `Carrito`, `MisPedidos` |
| RF4 | La cooperativa gestiona productos y estados de pedidos | `POST/PUT/DELETE /api/productos`, `PATCH /api/pedidos/:id/estado` | `ProductosCooperativa`, `PedidosCooperativa` |
| RF5 | Panel de ventas por producto y por mes | `GET /api/ventas?agrupar=` | `Ventas` |

Regla transversal: **cada cooperativa solo ve y modifica lo suyo** (filtro por `cooperativa_id`, 404 si no es suyo).

## Recortes decididos (para llegar al viernes)

- Login sin contraseña (selector de usuarios) en lugar de login real con token.
- Un pedido = una cooperativa.
- Panel de ventas como tabla (`GROUP BY`) en lugar de gráficos.
- Sin cancelación de pedidos, sin fotos de productos.

## Cronograma

| Cuándo | Qué |
|---|---|
| Mié 02/12, 21 a 24 | Contrato de API v1.0 acordado por los tres. Esqueleto del MVP generado con IA, probado de punta a punta. Push a `main` con CI en verde. |
| Jue 03/12, 17:30 a 18:00 | Cada una lo corre en su compu siguiendo el README. |
| Jue 03/12, 18 a 22 | Cada rol entiende y mejora su parte en ramas propias con PRs chicos (`docs/tareas-jueves.md`). |
| Jue 03/12, 20:30 a 22 | Integración. 22:00 freeze: lo que no anda se saca de la demo. |
| Vie 04/12 | Demo técnica (clase 5). Repo final armado por partes (cada integrante sube lo suyo) y entrega antes de las 23:59. |

## Forma de trabajo

- Ramas por tarea y PR a `main`; el CI tiene que estar en verde para mergear (protección de rama).
- Conventional Commits, TypeScript estricto sin `any`, nombres de dominio en español (ver `AGENTS.md`).
- Todo lo que genera la IA se lee, se prueba y se anota en `docs/bitacora.md` con su veredicto.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Código generado por IA que nadie entiende | Cada rol lee y explica su parte antes de la demo |
| Subir secretos (`.env`) | `.gitignore` + `.env.example`; verificado que el repo no tiene `.env` |
| Tests de integración que borran la base de la demo | Corren solo con `TEST_DATABASE_URL` apuntando a otra base |
| Poco tiempo | Recortes de alcance y freeze a las 22 del jueves |
