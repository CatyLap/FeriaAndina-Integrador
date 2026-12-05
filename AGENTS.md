# AGENTS.md · Reglas para agentes de IA en Feria Andina

Leé esto antes de proponer o cambiar código en este repo.

## Proyecto
- `web/`: React 18 + TypeScript + Redux Toolkit (Vite). `api/`: Node + Express 5 + PostgreSQL (`pg`).
- El contrato entre front y back es `docs/api-contract.md` (y `docs/openapi.yaml`). Si cambiás un endpoint, actualizá los dos.

## Reglas de código
- TypeScript estricto. **Prohibido `any`**: usá `unknown` y validá.
- Nombres de dominio **en español** (`pedido`, `cooperativa`, `precioUnitario`, `calcularTotal`).
- SQL siempre parametrizado (`$1`, `$2`). Nunca concatenar valores en el SQL.
- Toda modificación filtra por `cooperativa_id` del usuario logueado. Si no es suyo: 404.
- Errores siempre `{ "error": "..." }`. Nunca devolver `error.message` ni el stack en un 500.
- El precio y el total los calcula el back, con el precio de la base.
- Nunca commitear `.env` ni credenciales. Solo `.env.example`.

## Antes de terminar
- `npm run lint` y `npm test` en la carpeta que tocaste (`api/` o `web/`).
- Si agregás una regla de negocio, agregá su test con casos borde.

## Commits
- Conventional Commits: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `ci:`, `chore:`. Un cambio por commit.
