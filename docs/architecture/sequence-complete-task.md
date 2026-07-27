# Sequence: completar una tarea (PATCH /tasks/[id]/complete)

Diagrama de secuencia del flujo de completar una tarea, derivado del código
actual. Complementa el [ERD](./erd.md) y los diagramas C4 de
[contexto](./c4-context.md) y [contenedores](./c4-container.md).

## Evidencia

- Handler `PATCH` en `app/tasks/[id]/complete/route.ts:13`. El método real es
  `PATCH`, no POST.
- Validación del id con `Number.isInteger` antes de tocar el store
  (`app/tasks/[id]/complete/route.ts:16-18`). Id inválido responde `400` y el
  store nunca se invoca en esa rama.
- `store.complete(id)` en `lib/tasks.ts:35-42`: hace `tasks.get(id)` sobre el
  `Map`; si no existe devuelve `undefined` y el handler lo traduce a `404`
  (`app/tasks/[id]/complete/route.ts:21-23`).
- En éxito, la tarea se muta in situ (`task.done = true`, `lib/tasks.ts:40`) y
  el handler serializa la misma referencia con `NextResponse.json`
  (`app/tasks/[id]/complete/route.ts:25`).

## Diagrama

```mermaid
sequenceDiagram
    autonumber
    participant Client as Cliente HTTP
    participant Handler as PATCH /tasks/[id]/complete<br/>(app/tasks/[id]/complete/route.ts)
    participant Store as store: TaskStore<br/>(lib/tasks.ts)
    participant Map as tasks: Map<number, Task>

    Client->>Handler: PATCH /tasks/:id/complete
    Handler->>Handler: const { id } = await params
    Handler->>Handler: taskId = Number(id)

    alt id inválido (!Number.isInteger(taskId))
        Handler-->>Client: 400 { error: "id inválido" }
        Note over Handler,Store: el store nunca se invoca en esta rama
    else id entero
        Handler->>Store: complete(taskId)
        Store->>Map: get(id)

        alt tarea no encontrada (get devuelve undefined)
            Map-->>Store: undefined
            Store-->>Handler: undefined
            Handler-->>Client: 404 { error: "Tarea no encontrada" }
        else éxito
            Map-->>Store: task
            Store->>Store: task.done = true (mutación in situ)
            Store-->>Handler: task
            Handler-->>Client: 200 task (NextResponse.json)
        end
    end
```

## Notas

- La validación acepta cualquier entero: `"3.5"` o `"abc"` dan `400`, pero
  `"-1"` o `"999"` pasan la validación y terminan en `404` porque el `Map` no
  los contiene.
- `complete()` no distingue causas de fallo: devuelve `undefined` y es el
  handler quien decide el código HTTP. La lógica de dominio queda en
  `TaskStore` y el handler solo enruta y serializa, según la convención de
  `CLAUDE.md`.
- Si la migración a Prisma reemplaza el `Map` por Prisma Client, el
  participante `Map` pasa a ser la base SQLite y las llamadas se vuelven
  asíncronas; regenerar este diagrama en ese momento.
