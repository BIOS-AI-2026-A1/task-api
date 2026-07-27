# ERD — task-api

Diagrama entidad-relación derivado de `prisma/schema.prisma`. Complementa los
diagramas C4 de [contexto](./c4-context.md) y [contenedores](./c4-container.md).

> Nota: el schema está definido y migrado (SQLite), pero el runtime todavía usa
> el `TaskStore` en memoria (`lib/tasks.ts`). Ver la deviación aprobada en
> `CLAUDE.md`.

## Evidencia

- Modelo único `Task` (`prisma/schema.prisma:14-20`). No hay más modelos ni
  campos `@relation`, por lo tanto el diagrama no tiene relaciones.
- Clave primaria: `id` con `@id @default(autoincrement())`
  (`prisma/schema.prisma:15`). Es la única clave declarada.
- Claves foráneas: ninguna. Tampoco hay `@unique`, `@@id` ni `@@unique`.
- Datasource SQLite (`prisma/schema.prisma:10-12`); la URL de conexión vive en
  `prisma.config.ts`.

## Diagrama

```mermaid
erDiagram
    Task {
        Int id PK "autoincrement"
        String title
        Boolean done "default: false"
        DateTime createdAt "default: now()"
        DateTime updatedAt "auto en cada update (@updatedAt)"
    }
```

## Notas

- El diagrama es deliberadamente mínimo porque el modelo lo es: una tabla,
  cinco columnas, una clave primaria. Refleja exactamente lo que existe en el
  schema, no relaciones hipotéticas (por ejemplo, un modelo `User`).
- Si la migración a Prisma Client agrega relaciones (usuarios, etiquetas,
  etc.), regenerar este ERD junto con el schema.
