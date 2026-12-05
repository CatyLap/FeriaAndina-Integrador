# Feria Andina

Aplicación web para que las cooperativas de productores y artesanos de la Quebrada y la Puna publiquen su catálogo, reciban pedidos y vean sus ventas. Proyecto integrador del curso *AI Developer Accelerator & Professional Skills*.

**Qué se puede hacer (MVP):**

- Entrar como **cooperativa** o como **comprador** (selector de usuarios, sin contraseña).
- **Comprador:** ver el catálogo, armar un carrito (de una sola cooperativa), confirmar el pedido y ver sus pedidos.
- **Cooperativa:** alta, edición y baja de productos con stock; ver sus pedidos y pasarlos de `recibido` → `preparado` → `entregado`; ver ventas por producto y por mes.

## Stack

| Parte | Tecnología |
|---|---|
| `web/` | React 18 + TypeScript + Redux Toolkit, con Vite |
| `api/` | Node + Express 5 + PostgreSQL (`pg`, SQL parametrizado) |
| `database/` | `schema.sql` y `seed.sql` |
| Tests | Vitest (reglas de negocio, carrito y API con Supertest) |
| CI | GitHub Actions (`.github/workflows/ci.yml`) |

## Documentación

| Archivo | Qué tiene |
|---|---|
| [`docs/api-contract.md`](docs/api-contract.md) | Contrato entre el front y el back (v1.0) |
| [`docs/openapi.yaml`](docs/openapi.yaml) | La API en formato OpenAPI 3 (se puede abrir en [editor.swagger.io](https://editor.swagger.io)) |
| [`docs/plan.md`](docs/plan.md) | Plan, roles, alcance y cronograma |
| [`CHANGELOG.md`](CHANGELOG.md) | Cambios por versión |
| [`docs/bitacora.md`](docs/bitacora.md) | Decisiones tomadas con IA, veredicto y cómo se verificaron |
| [`docs/impacto.md`](docs/impacto.md) | Medición del impacto de la IA por tarea |
| [`docs/cheatsheet.md`](docs/cheatsheet.md) | Una página con prompts, comandos, reglas y errores típicos de la IA |
| [`AGENTS.md`](AGENTS.md) y [`.agents/skills/`](.agents/skills/) | Reglas para los agentes y biblioteca de prompts del equipo |

## Cómo correrlo

Necesitás **Node 22 o más** (`node -v` para ver tu versión) y **PostgreSQL 14 o más** instalados.

```bash
git clone https://github.com/CatyLap/FeriaAndina-Integrador.git
cd FeriaAndina-Integrador

# 1. API
cd api
npm install
cp .env.example .env        # y poné la contraseña de tu PostgreSQL en DATABASE_URL
npm run db:reset            # crea la base feria_andina con datos de prueba
npm run dev                 # API en http://localhost:3000/api

# 2. Front (en otra terminal)
cd web
npm install
npm run dev                 # abrir http://localhost:5173
```

`npm run db:reset` **borra todo** y vuelve a cargar los datos de prueba. Sirve para dejar la demo limpia.

## Tests

```bash
cd api && npm test     # reglas de negocio
cd web && npm test     # carrito (Redux)
```

Los tests de integración de la API (`api/tests/api.test.ts`) corren solo si definís `TEST_DATABASE_URL` con una base **distinta** a la de la demo, porque la borran:

```bash
TEST_DATABASE_URL=postgres://postgres:TU_CLAVE@localhost:5432/feria_andina_test npm test
```

En GitHub Actions corren siempre, con un PostgreSQL propio.

## Decisiones del MVP

- **Login sin contraseña:** el front manda `X-Usuario-Id`. No es seguro; es una simplificación consciente para la demo.
- **Un pedido = una cooperativa** (como una factura a un solo proveedor).
- **El precio y el total los calcula el back** con el precio de la base, y el stock se descuenta en una transacción (si no alcanza → 409 y no se descuenta nada).
- **Control de acceso:** toda modificación filtra por `cooperativa_id`; si algo es de otra cooperativa responde 404 (OWASP A01).
- **Errores** siempre como `{ "error": "..." }`, sin mostrar detalles internos.

## Qué mejoraríamos con más tiempo

Login real con contraseña y token, carrito de varias cooperativas, gráficos en el panel, cancelar pedidos, historial de estados, alerta de stock bajo y fotos de productos. Ver la lista completa en la sección 4 del contrato.
