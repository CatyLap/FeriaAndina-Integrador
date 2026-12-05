---
name: nuevo-endpoint
description: Crear o cambiar un endpoint de la API de Feria Andina siguiendo el contrato, con control de acceso por cooperativa, SQL parametrizado, errores { error } y tests.
---

# Nuevo endpoint de la API

## Cuándo usarla
Cuando hay que agregar o modificar una ruta en `api/src/rutas/`.

## Uso real en el proyecto
Con este pedido se generaron las rutas de `productos.ts`, `pedidos.ts`, `usuarios.ts` y `ventas.ts` del MVP (02/12).

## Prompt
```
Sos dev back de Feria Andina (Express 5 + pg + TypeScript estricto). Leé AGENTS.md y docs/api-contract.md.
Necesito el endpoint: <MÉTODO> /api/<ruta> — <qué hace> — rol: <cooperativa|comprador|público>.
Reglas:
- Usá requiereUsuario('<rol>') de src/sesion.ts y cooperativaActual(res) si es de cooperativa.
- SQL parametrizado ($1, $2). Si modifica, filtrá por cooperativa_id y devolvé 404 si no es suyo.
- Validá el body en src/reglas.ts (sin any, usá unknown) y tirá ErrorHttp(400, '...') con mensaje en español.
- Errores siempre { "error": "..." }. Nunca error.message en un 500.
- Agregá tests de integración en tests/api.test.ts: caso feliz, 400, 401/403 y 404 de otra cooperativa.
- Actualizá docs/openapi.yaml.
Antes de escribir código, decime qué archivos vas a tocar.
```

## Cómo verificar
`npm run lint` y `npm test` en `api/`; probar con Thunder Client o curl un 404 con el usuario de otra cooperativa.
