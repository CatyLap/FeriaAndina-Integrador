# Medición del impacto de la IA

Para cada tarea medimos el **tiempo** con IA contra el estimado sin IA, la **calidad** (si pasó tests o revisión al primer intento) y el **retrabajo** (cuánto hubo que corregir de lo que generó la IA).

Los tiempos con IA salen de lo que anotamos y del horario de los mensajes. Los tiempos sin IA son **estimaciones del equipo**.

| # | Tarea | Fecha | Tiempo con IA | Estimado sin IA | Calidad | Retrabajo |
|---|---|---|---|---|---|---|
| 1 | Contrato de API v1.0 | 02/12 | 30 min | 16 h (2 días de 8 h) para las tareas 1 y 2 juntas | Bien: sirvió de base sin cambios después de acordarlo | Medio: ajustamos 8 decisiones en equipo antes de aceptarlo |
| 2 | MVP completo (api + web + schema + tests + CI) | 02/12 | 1 h 30 min | (incluido en la 1) | Muy bien: anduvo de punta a punta y el CI pasó al primer push (31 s) | Bajo en el código. Alto en entenderlo: hubo que estudiarlo para poder defenderlo |
| 3 | Code review con IA (clase 4) | 02/12 | Una clase | Más del doble, sin la checklist de seguridad | Encontró problemas reales: `.env` commiteado y `error.message` en un 500 | Bajo: no aceptamos los comentarios a ciegas, cada uno se clasificó 🔴/🟡 |
| 4 | Documentación de entrega (OpenAPI, CHANGELOG, plan, cheatsheet, skills) | 04/12 | 10 min + revisión | 4 h | OpenAPI validado al primer intento | Medio: hubo que reajustar algunos archivos al cambiar al repo nuevo |
| 5 | Separar el proyecto por rol y subirlo a un repo nuevo | 04/12 | 40 min | 1 h 30 min | Bien: el repo armado quedó idéntico al verificado, sin `.env` | Bajo |
| 6 | Resolver un error de Git ("upstream is gone") | 04/12 | 2 min | 20 min | Bien: era que faltaba el primer `push` | Ninguno |

## Resumen

| | Total |
|---|---|
| Tiempo con IA (tareas 1, 2, 4, 5 y 6) | Aprox. 2 h 50 min |
| Estimado sin IA (mismas tareas) | Aprox. 21 h 50 min |
| Ahorro aproximado | Aprox. 19 h (el 87 %) |
| Tareas con retrabajo medio o alto | 3 de 6 |

## Conclusión

La IA nos ahorró la mayor parte del tiempo en generar código y documentación: el MVP y el contrato salieron en 2 h en lugar de 2 días. El costo apareció en otro lado: hubo que **entender y verificar** todo lo que generó (con tests, CI, code review y probándolo de punta a punta), porque un código que no entendemos no lo podemos defender. Conviene delegarle lo repetitivo y lo que se puede verificar con tests, y dejar para el equipo las decisiones de alcance y de seguridad. Lo que haríamos distinto: subir el trabajo al repo apenas se hace, para no tener que rearmarlo al final.
