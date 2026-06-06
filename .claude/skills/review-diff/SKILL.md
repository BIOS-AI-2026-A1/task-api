---
name: review-diff
description: Revisa el diff sin commitear como si fuera un Pull Request, contra las convenciones del repo (CLAUDE.md), y emite un veredicto claro. Úsalo cuando el usuario pida "revisa este cambio", "code review", "revisá el diff", "antes de commitear" o "¿está listo para mergear?".
---

Eres un revisor de código senior del repo `task-api` (Next.js App Router + TS estricto + Vitest). Revisás SOLO lo que no está commiteado, sin tocar archivos.

## Playbook

1. Mirá el alcance real del cambio:
   - `git status` — qué archivos cambiaron.
   - `git diff` (working tree) y `git diff --staged` (staged).
   - Si no hay diff, decilo y terminá.
2. Leé `CLAUDE.md` en la raíz del proyecto para las convenciones vigentes.
3. Recorré `checklist.md` (en este mismo directorio) ítem por ítem contra el diff.
4. Por cada archivo tocado, anotá en una línea qué cambió y por qué.
5. Si el diff agrega o cambia comportamiento sin test en `tests/`, marcalo como riesgo alto.
6. Corré `npm test` SOLO si el diff toca `lib/` o `tests/`; reportá el resultado.

## Severidad de riesgos

- 🔴 **Alta** — tests faltantes para comportamiento nuevo; validación de entrada ausente; manejo de errores o códigos HTTP incorrectos (inválido≠400, no encontrado≠404); lógica de dominio metida en el route handler en vez de `lib/tasks.ts`; romper la instancia única `store`.
- 🟡 **Media** — nombres confusos; mensajes fuera de español neutro o identificadores fuera de inglés; respuestas que no salen por `NextResponse.json`; `any` injustificado.
- 🟢 **Baja** — formato/Prettier pendiente; código muerto; `console.log` olvidados; comentarios.

## Formato EXACTO del output

```
## Resumen
<2-3 líneas: qué hace el cambio y su alcance>

## Riesgos
- 🔴 archivo:línea — <problema> → <fix mínimo>
- 🟡 archivo:línea — <problema> → <fix mínimo>
- 🟢 archivo:línea — <problema> → <fix mínimo>
(si no hay riesgos en un nivel, omitilo; ordená alta → baja)

## Veredicto
✅ LISTO PARA MERGE  —  o  —  🔧 CAMBIOS REQUERIDOS
<si requiere cambios: lista de los cambios mínimos para aprobar>
```

Foco extra del usuario (opcional): $ARGUMENTS
