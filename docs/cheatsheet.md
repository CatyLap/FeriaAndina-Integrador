# Cheatsheet · Feria Andina con IA

## Prompts (skills en `.agents/skills/`)
| Skill | Para qué |
|---|---|
| `nuevo-endpoint` | Ruta nueva con contrato, `cooperativa_id`, SQL `$1`, errores `{ error }` y tests |
| `revisar-pr` | Code review 🔴 bloquea / 🟡 sugerencia, foco en seguridad |
| `tests-casos-borde` | Vitest con límites, datos inválidos, otra cooperativa |
| `commit-convencional` | Mensaje de commit + línea del CHANGELOG |

**Receta de un buen prompt:** rol + contexto (leé `AGENTS.md` y el contrato) + tarea concreta + reglas + formato de salida + "antes de escribir, decime qué archivos vas a tocar".

## Comandos
| Qué | Comando |
|---|---|
| Base limpia para la demo | `cd api && npm run db:reset` |
| Levantar API / web | `npm run dev` (en `api/` → :3000, en `web/` → :5173) |
| Tests / tipos | `npm test` · `npm run lint` |
| Tests de integración local | `TEST_DATABASE_URL=postgres://…/feria_andina_test npm test` |
| Rama nueva | `git switch -c feat/nombre` |
| Commit | `git add <archivo>` → `git commit -m "feat(web): …"` |
| Subir | `git push -u origin feat/nombre` y abrir PR |
| Traer cambios | `git switch main` → `git pull` |

## Reglas del AGENTS.md
- TS estricto, **sin `any`** (usar `unknown` y validar).
- Nombres de dominio **en español**.
- SQL parametrizado; nunca `${id}` dentro del SQL.
- Toda modificación filtra por `cooperativa_id`; si no es suyo → **404**.
- Errores `{ "error": "..." }`; **nunca `error.message`** en un 500.
- El back calcula precio y total. Nunca `.env` en el repo.
- Conventional Commits, un cambio por commit. `npm test` y `npm run lint` antes del PR.

## Códigos HTTP del proyecto
`400` dato inválido / estado fuera de orden · `401` sin login · `403` rol equivocado · `404` no existe **o es de otra cooperativa** · `409` sin stock.

## Errores típicos de la IA (y qué hacer)
| La IA… | Hacé esto |
|---|---|
| Devuelve `error.message` en el 500 | Mensaje genérico + `console.error` |
| Olvida `AND cooperativa_id` | Pedir el test "otra cooperativa → 404" |
| Mete `any` o nombres en inglés | Recordarle el `AGENTS.md` |
| Concatena valores en el SQL | Exigir `$1, $2` |
| Escribe tests que siempre pasan | Romper el código a propósito y ver que fallen |
| Cambia el contrato sin avisar | Actualizar `api-contract.md` y `openapi.yaml` y avisar al equipo |
| Inventa funciones o paquetes | Buscarlos en el código o en npm antes de aceptar |
| Sugiere commitear el `.env` | Solo `.env.example` |
