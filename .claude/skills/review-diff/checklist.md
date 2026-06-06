# Checklist de review — task-api

Revisá cada ítem contra el diff. Si un ítem no aplica al cambio, omitilo.

## 🔴 Severidad alta

- [ ] La lógica de dominio vive en `lib/tasks.ts` (`TaskStore`); el route handler solo enruta y serializa.
- [ ] Las rutas usan la instancia única `store` exportada desde `lib/tasks.ts` (no crean otra).
- [ ] Todo cambio de comportamiento tiene su test en `tests/`.
- [ ] La entrada se valida en POST/PUT; entrada inválida responde `400`.
- [ ] Recurso no encontrado responde `404`.
- [ ] Hay manejo de errores explícito; no se filtran excepciones sin controlar.
- [ ] No se rompe el contrato de tipos de `Task` ni la firma pública de `TaskStore`.

## 🟡 Severidad media

- [ ] Todas las respuestas salen por `NextResponse.json` (nunca string/HTML crudo).
- [ ] Mensajes y comentarios en español neutro; identificadores en inglés.
- [ ] Nombres claros y consistentes con el código existente.
- [ ] TS estricto: sin `any` injustificado; se respeta el alias de import `@/*`.
- [ ] Sin cambios de comportamiento ocultos no descritos en el resumen.

## 🟢 Severidad baja

- [ ] El código pasa `npm run format` (Prettier sobre `app`, `lib`, `tests`).
- [ ] No queda código muerto, imports sin usar ni variables sin referenciar.
- [ ] No quedan `console.log` ni debug olvidados.
- [ ] Comentarios solo donde aportan; nada redundante.
