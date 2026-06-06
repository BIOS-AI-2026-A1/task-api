# task-api

Mini API de tareas en **Next.js (App Router)**. Es el **proyecto-demo de la clase S4.2** (Claude Code intermedio): sobre este repo se ejecuta el ciclo plan mode → review → execute → checkpoint, se crea un slash command `/review-pr` y se agrega un hook básico.

## Cómo usarlo

```bash
# Copialo a tu carpeta de trabajo (no trabajes dentro de la carpeta del curso)
cp -r courses/ia-para-software/s4.2-claude-code-intermedio/exercises/starter/task-api ~/dev/task-api
cd ~/dev/task-api

npm install
npm test          # 4 tests en verde
npm run dev       # http://localhost:3000  (probá http://localhost:3000/tasks)
git status        # limpio — listo para la demo
```

## Endpoints actuales

| Método | Ruta         | Archivo                   | Descripción                              |
| ------ | ------------ | ------------------------- | ---------------------------------------- |
| GET    | `/tasks`     | `app/tasks/route.ts`      | Lista todas las tareas                   |
| POST   | `/tasks`     | `app/tasks/route.ts`      | Crea una tarea — body `{ "title" }`      |
| DELETE | `/tasks/:id` | `app/tasks/[id]/route.ts` | Borra una tarea — `204` si existía, `404` si no |

## Estructura

```
task-api/
├── CLAUDE.md          # convenciones del proyecto (contexto para Claude Code)
├── app/
│   ├── layout.tsx     # layout raíz mínimo
│   ├── page.tsx       # lista los endpoints
│   └── tasks/
│       ├── route.ts        # GET /tasks, POST /tasks
│       └── [id]/route.ts   # DELETE /tasks/:id
├── lib/
│   └── tasks.ts       # TaskStore: list / add / get / remove + store
└── tests/
    └── tasks.test.ts  # tests del TaskStore
```
