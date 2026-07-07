# Diagrama de Contenedores C4 (nivel 2) — task-api

Nivel 2 del modelo C4 para `task-api`. Ver el nivel 1 en
[c4-context.md](./c4-context.md).

## Evidencia

- Todo el sistema corre en **un único proceso Node.js** (`next dev` / `next start`,
  `package.json:7-9`). No hay contenedores desplegados por separado.
- **Route handlers** (capa HTTP/JSON): `app/tasks/route.ts` (GET/POST /tasks),
  `app/tasks/[id]/route.ts` (GET /tasks/[id]) y
  `app/tasks/[id]/complete/route.ts` (POST /tasks/[id]/complete). Por convención
  (`CLAUDE.md`) solo enrutan y serializan con `NextResponse.json`.
- **Página web** (`app/page.tsx` + `app/layout.tsx`): renderiza el listado de
  endpoints disponibles.
- **TaskStore** (`lib/tasks.ts:12`): lógica de dominio con persistencia en un
  `Map` en memoria (`lib/tasks.ts:14`). Las rutas comparten la instancia única
  `store` (`lib/tasks.ts:53`) vía import directo — la comunicación entre
  contenedores lógicos es una llamada a función dentro del mismo proceso, no red.

## Diagrama

```mermaid
C4Container
    title Contenedores — task-api

    Person(apiClient, "Cliente de la API", "Desarrollador o aplicación que consume los endpoints JSON de tareas.")
    Person(browserUser, "Visitante del navegador", "Persona que consulta el listado de endpoints.")

    System_Boundary(taskApi, "task-api (un único proceso Next.js)") {
        Container(routeHandlers, "Route handlers", "Next.js App Router (route.ts)", "Exponen GET/POST /tasks, GET /tasks/[id] y POST /tasks/[id]/complete. Solo enrutan, validan y serializan JSON.")
        Container(webPage, "Página de documentación", "Next.js / React (page.tsx)", "Página raíz que lista los endpoints disponibles.")
        ContainerDb(taskStore, "TaskStore (en memoria)", "TypeScript, Map<number, Task>", "Lógica de dominio y estado de las tareas. Instancia única `store` compartida por todas las rutas. El estado se pierde al reiniciar el proceso.")
    }

    Rel(apiClient, routeHandlers, "Consume la API de tareas", "HTTP/JSON")
    Rel(browserUser, webPage, "Consulta los endpoints", "HTTP/HTML")
    Rel(routeHandlers, taskStore, "Lee y escribe tareas", "llamadas a función (import de `store`)")
```

## Notas

- «Contenedor» aquí es la unidad lógica del modelo C4, no un contenedor de
  despliegue: los tres viven en el mismo proceso Node.js. Si `TaskStore` se
  reemplazara por una base de datos real, `taskStore` pasaría a ser un
  contenedor desplegado aparte y la relación cambiaría a un protocolo de red.
- No hay sistemas externos en este nivel, consistente con el nivel 1
  (sin `.env.example`, sin `process.env`, sin `fetch` salientes).
