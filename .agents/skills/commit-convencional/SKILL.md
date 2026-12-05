---
name: commit-convencional
description: Redactar el mensaje de commit (Conventional Commits, en español) y la entrada del CHANGELOG a partir de los cambios en stage.
---

# Commit convencional + CHANGELOG

## Cuándo usarla
Antes de cada commit, y al cerrar una versión.

## Uso real en el proyecto
Los commits de este repo (`chore:` base, `feat(api):`, `feat(web):`, `test:`, `ci:`, `docs:`) y la entrada `[1.0.0]` de `CHANGELOG.md`.

## Prompt
```
Mirá `git diff --staged` y escribí un mensaje de commit Conventional Commits en español:
- tipo: feat | fix | docs | test | refactor | ci | chore
- scope opcional: api, web, db, docs, ci
- título de menos de 72 caracteres, en imperativo ("agrega", "corrige")
- si mezcla cosas distintas, decime cómo separarlo en varios commits (un cambio por commit)
Después proponé la línea para CHANGELOG.md en la sección [Sin publicar] (Agregado / Cambiado / Corregido).
```

## Cómo verificar
Leer el diff antes de aceptar el mensaje; que el título describa lo que de verdad cambió.
