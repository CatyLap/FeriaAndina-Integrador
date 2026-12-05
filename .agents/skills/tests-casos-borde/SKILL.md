---
name: tests-casos-borde
description: Generar tests con Vitest de una regla de negocio o endpoint de Feria Andina, cubriendo casos borde (límites de stock, cantidades inválidas, estados fuera de orden, otra cooperativa).
---

# Tests con casos borde

## Cuándo usarla
Al agregar o cambiar una regla en `api/src/reglas.ts`, un endpoint, o el carrito en `web/src/store/`.

## Uso real en el proyecto
Con este pedido se armaron `api/tests/reglas.test.ts` (estados, `validarItems`, `calcularTotal` con redondeo en centavos, `validarProducto`), `api/tests/api.test.ts` (Supertest contra PostgreSQL) y `web/src/store/carritoSlice.test.ts`.

## Prompt
```
Escribí tests con Vitest para <función o endpoint> de Feria Andina. Leé AGENTS.md.
Además del caso feliz, cubrí casos borde:
- límites: 0, 1, el valor exacto disponible y uno más (ej.: pedir exactamente el stock que queda)
- datos inválidos: negativos, decimales donde va entero, string, null, body vacío
- reglas de negocio: estado que saltea un paso, pedido ya entregado, productos de dos cooperativas
- control de acceso: usuario de otra cooperativa (404), sin login (401), rol equivocado (403)
- dinero: sumas con decimales (0.1 + 0.2) y redondeo a centavos
Nombres de los tests en español, describiendo el comportamiento. No modifiques el código para que pase el test: si falla, avisame.
```

## Cómo verificar
Correr `npm test`. Romper a propósito la regla (por ejemplo, sacar el `AND stock >= $1`) y confirmar que algún test falla; si no falla, el test no sirve.
