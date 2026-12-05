---
name: revisar-pr
description: Code review de un PR o rama de Feria Andina con foco en seguridad (OWASP A01, secretos, errores) y reglas del AGENTS.md, clasificando cada comentario en 🔴 bloquea / 🟡 sugerencia.
---

# Revisar un PR

## Cuándo usarla
Antes de aprobar un PR a `main`, o para revisar código que generó la IA.

## Uso real en el proyecto
En la clase 4 (02/12) la usamos para revisar las ramas `feat/filtro-precio` y `feat/actualizar-precio`. Encontró: `.env` commiteado, `error.message` en el 500, ruta sin control de rol y un `!` sin chequear 404. Esas lecciones quedaron en el MVP (manejador de errores de `api/src/app.ts` y `.gitignore`).

## Prompt
```
Revisá este diff de Feria Andina como un dev senior. Leé AGENTS.md primero.
Clasificá cada comentario:
🔴 bloquea el merge (seguridad, datos incorrectos, rompe el contrato, secreto commiteado)
🟡 sugerencia (estilo, nombres, mejora no urgente)
Revisá especialmente:
- ¿Se filtra por cooperativa_id? ¿Responde 404 si no es suyo? (OWASP A01)
- ¿SQL parametrizado?
- ¿Hay .env, claves o tokens?
- ¿Algún 500 devuelve error.message o el stack?
- ¿Hay any? ¿Nombres en español?
- ¿Hay tests del cambio, con casos borde?
Para cada comentario: archivo:línea, problema, por qué importa y cómo arreglarlo.
<pegar diff>
```

## Cómo verificar
No aceptar los comentarios de la IA a ciegas: cada 🔴 se reproduce (test o curl) antes de pedir el cambio.
