# Changelog

Todos los cambios importantes del proyecto se anotan acá.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y las versiones siguen [SemVer](https://semver.org/lang/es/).
Los commits siguen [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/) (`feat:`, `fix:`, `docs:`, `test:`, `ci:`, `chore:`).

## [Sin publicar]

### Agregado
- Documentación de entrega: `docs/openapi.yaml`, `docs/plan.md`, `docs/impacto.md`, `docs/cheatsheet.md` y bitácora completa en `docs/bitacora.md`.
- Biblioteca de prompts del equipo como skills en `.agents/skills/`.
- `AGENTS.md` con las reglas del proyecto para los agentes de IA.

## [1.0.0] - 2026-12-02

Primera versión del MVP, generada con IA y probada de punta a punta el 02/12. Subida a este repo el 04/12 por partes: base y front (Caty), API y base de datos (Ari), tests, CI y documentación (Mari).

### Agregado
- **RF1 · Ingreso:** selector "Entrar como…" con usuarios precargados (cooperativa o comprador), sin contraseña (`POST /api/login`, header `X-Usuario-Id`).
- **RF2 · Catálogo y carrito:** catálogo de productos activos y carrito en Redux Toolkit, de una sola cooperativa por pedido.
- **RF3 · Pedidos:** confirmar pedido en una transacción; el back calcula precio y total y descuenta stock (409 si no alcanza). El comprador ve sus pedidos.
- **RF4 · Gestión de la cooperativa:** alta, edición y baja lógica de productos; avance de estados `recibido → preparado → entregado` (solo hacia adelante).
- **RF5 · Panel de ventas:** ventas por producto y por mes, con total entregado.
- Control de acceso por `cooperativa_id` en toda modificación (404 si es de otra cooperativa).
- Manejador único de errores `{ "error": "..." }` sin exponer `error.message` en los 500.
- Tests con Vitest: reglas de negocio, carrito (Redux) e integración de la API con Supertest contra PostgreSQL.
- CI en GitHub Actions: lint (tsc), tests y build de `api/` y `web/`.
- Contrato de API v1.0 en `docs/api-contract.md` y `README.md` con pasos para correrlo.
