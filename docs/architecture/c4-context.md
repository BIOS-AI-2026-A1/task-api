# Diagrama de Contexto C4 (nivel 1) — task-api

Diagrama inferido a partir de la estructura del repo (`app/`, `lib/`), el
`package.json` y las convenciones de `CLAUDE.md`.

## Evidencia

- **Sistema**: `task-api`, una mini API de tareas en Next.js 15 (App Router) + TypeScript.
- **Usuarios**: clientes HTTP que consumen los endpoints JSON (`GET/POST /tasks`,
  `GET /tasks/[id]`, `POST /tasks/[id]/complete`) y personas que visitan la
  página raíz (`app/page.tsx`), que solo lista los endpoints disponibles.
- **Persistencia**: en memoria (`TaskStore` en `lib/tasks.ts`, instancia única
  `store`). No es un sistema externo.
- **Sistemas externos**: no hay evidencia de ninguno. No existe `.env.example`,
  no se usa `process.env`, no hay llamadas `fetch` salientes ni dependencias de
  bases de datos, colas o servicios de terceros en `package.json`.

## Diagrama

```mermaid
C4Context
    title Contexto del sistema — task-api

    Person(apiClient, "Cliente de la API", "Desarrollador o aplicación que consume los endpoints JSON de tareas (listar, crear, consultar, completar).")
    Person(browserUser, "Visitante del navegador", "Persona que abre la página raíz para ver el listado de endpoints disponibles.")

    System(taskApi, "task-api", "Mini API de tareas en Next.js (App Router) + TypeScript. Lógica de dominio en TaskStore con persistencia en memoria.")

    Rel(apiClient, taskApi, "Consume la API de tareas", "HTTP/JSON")
    Rel(browserUser, taskApi, "Consulta la documentación de endpoints", "HTTP/HTML")
```

## Notas

- No se incluye ningún sistema externo porque no hay evidencia de integración
  alguna: la persistencia es en memoria y se pierde al reiniciar el proceso.
- Si en el futuro se agrega una base de datos, autenticación u otro servicio,
  este diagrama debe actualizarse.
