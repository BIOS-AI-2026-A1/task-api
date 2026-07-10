# task-api — convenciones

Mini API de tareas construida con **Next.js (App Router)** + TypeScript. Persistencia en memoria. Tests con Vitest.

> Deviación aprobada: el schema de Prisma (SQLite) ya está definido y migrado, pero el runtime todavía usa el `TaskStore` en memoria. La migración de `TaskStore` y rutas a Prisma Client queda para una fase posterior.

## Stack

- Next.js 15 (App Router). Las rutas viven en `app/.../route.ts` (route handlers).
- TypeScript estricto. Alias de import `@/*` apunta a la raíz del proyecto.
- Tests con Vitest sobre la lógica de dominio. Formato con Prettier.
- Prisma 7 + SQLite: el modelo vive en `prisma/schema.prisma`; la URL de conexión va en `prisma.config.ts` (en Prisma 7 ya no se declara `url` en el datasource del schema). El cliente se genera en `lib/generated/prisma/` (ignorado por git y Prettier; regenerar con `npx prisma generate`).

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
lib/generated/prisma/ # Prisma Client generado (no editar, no se commitea)
prisma/schema.prisma  # modelo Task (SQLite) + migraciones en prisma/migrations/
prisma.config.ts      # config de Prisma 7 (ruta del schema y DATABASE_URL)
tests/tasks.test.ts   # tests del TaskStore
```

## Comandos

- `npm run dev` — Next en `http://localhost:3000` (probá `GET /tasks`).
- `npm test` — corre la suite de Vitest una vez.
- `npm run format` — Prettier sobre `app`, `lib` y `tests`.
- `npm run db:migrate` — crea/aplica migraciones de Prisma (SQLite en `prisma/dev.db`).
- `npm run db:studio` — abre Prisma Studio para inspeccionar la base.
