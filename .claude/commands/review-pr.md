---
description: Revisa el diff actual como si fuera un Pull Request
allowed-tools: Bash(git diff:*), Bash(git status:*), Read
---
Revisá los cambios sin commitear de este repo.

1. Corré `git status` y `git diff`.
2. Por cada archivo cambiado: qué cambió y por qué.
3. Señalá riesgos: tests faltantes, validación, manejo de errores, nombres.
4. Cerrá con un veredicto: LISTO PARA MERGE o CAMBIOS REQUERIDOS.

Foco extra del usuario: $ARGUMENTS