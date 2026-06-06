# task-api — convenciones

Mini API de tareas construida con **Next.js (App Router)** + TypeScript. Persistencia en memoria. Tests con Vitest.

## Stack

- Next.js 15 (App Router). Las rutas viven en `app/.../route.ts` (route handlers).
- TypeScript estricto. Alias de import `@/*` apunta a la raíz del proyecto.
- Tests con Vitest sobre la lógica de dominio. Formato con Prettier.

## Convenciones

- La lógica de dominio vive en `lib/tasks.ts` (`TaskStore`). Las route handlers solo enrutan y serializan.
- Las rutas comparten una única instancia `store` exportada desde `lib/tasks.ts`.
- Cada cambio de comportamiento necesita un test en `tests/`.
- Respuestas siempre JSON vía `NextResponse.json`. Validación inválida → `400`. No encontrado → `404`.
- Mensajes y comentarios en español neutro; identificadores en inglés.

## Estructura

```
app/
  layout.tsx          # layout raíz mínimo
  page.tsx            # página que lista los endpoints
  tasks/route.ts      # GET /tasks, POST /tasks
lib/tasks.ts          # TaskStore (list/add/get) + store singleton
tests/tasks.test.ts   # tests del TaskStore
```

## Comandos

- `npm run dev` — Next en `http://localhost:3000` (probá `GET /tasks`).
- `npm test` — corre la suite de Vitest una vez.
- `npm run format` — Prettier sobre `app`, `lib` y `tests`.
