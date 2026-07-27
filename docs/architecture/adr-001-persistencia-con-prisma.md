# ADR-001: Migrar la persistencia de TaskStore en memoria a Prisma (SQLite en desarrollo, Postgres en producción)

## Estado

Aceptada (2026-07-10)

## Contexto

task-api persiste las tareas en un `Map<number, Task>` dentro de `TaskStore` (`lib/tasks.ts`). Las route handlers de Next.js comparten una única instancia `store` exportada como singleton. Este diseño fue suficiente para las demos iniciales, pero presenta limitaciones que bloquean el capstone antes de S8.2:

- **Volatilidad**: todo el estado se pierde en cada reinicio del servidor. En desarrollo esto ocurre con cada recompilación; en producción, con cada deploy o crash.
- **No escala horizontalmente**: cada instancia del proceso tiene su propio `Map`. Con dos o más instancias detrás de un balanceador, cada réplica ve un conjunto de tareas distinto y los ids autoincrementales (`nextId`) colisionan entre réplicas.
- **Sin garantías de durabilidad ni consistencia**: no hay transacciones, ni recuperación ante fallos, ni forma de inspeccionar los datos fuera del proceso.

Trabajo previo ya realizado (deviación aprobada registrada en `CLAUDE.md`): el modelo `Task` está definido en `prisma/schema.prisma` (SQLite), las migraciones iniciales existen en `prisma/migrations/`, y el cliente se genera en `lib/generated/prisma/`. El runtime todavía no usa Prisma.

Restricción de diseño: la interfaz pública de `TaskStore` (`list`, `add`, `get`, `complete`, `remove`) debe mantenerse, de modo que las route handlers y los tests conserven el mismo contrato conceptual.

### Alternativas consideradas

1. **Mantener el Map y serializar a un archivo JSON**: resuelve la volatilidad en desarrollo, pero no la concurrencia entre instancias ni la integridad de escrituras. Descartada.
2. **Postgres directo con un driver (`pg`) y SQL manual**: máximo control, pero sin migraciones gestionadas ni tipado generado; mayor costo de mantenimiento para un equipo pequeño. Descartada.
3. **ORM alternativo (Drizzle, TypeORM)**: viables, pero Prisma ya está adoptado en el proyecto (schema y migraciones existentes) y su tooling (Prisma Studio, `prisma migrate`) cubre las necesidades del capstone. Descartada para evitar retrabajo.

## Decisión

Migraremos la persistencia de task-api a **Prisma Client** sobre:

- **SQLite** en desarrollo (`prisma/dev.db`), ya configurado vía `prisma.config.ts`.
- **Postgres** en producción, configurado por `DATABASE_URL` en el entorno.

Lineamientos de la migración:

1. `TaskStore` conserva su interfaz pública (`list`, `add`, `get`, `complete`, `remove`) pero pasa a delegar en Prisma Client. Los métodos se vuelven asíncronos (`Promise<...>`), dado que todo acceso a base de datos lo es; la forma y semántica de los retornos se mantiene (por ejemplo, `get` sigue devolviendo `undefined` cuando no existe la tarea y `remove` sigue devolviendo `boolean`).
2. Las route handlers siguen siendo capa fina: enrutan, hacen `await` sobre el store y serializan con `NextResponse.json`. Los códigos de estado no cambian (400 validación inválida, 404 no encontrado).
3. Prisma Client se instancia como singleton reutilizable (patrón `globalThis` para sobrevivir el hot reload de Next en desarrollo).
4. El schema es la fuente de verdad del modelo; todo cambio estructural pasa por `npm run db:migrate` y queda versionado en `prisma/migrations/`.
5. La validación de dominio (por ejemplo, título no vacío) permanece en `TaskStore`, no se traslada a la base de datos.
6. Los datos de ejemplo dejan de crearse al importar el módulo y pasan a un script de seed explícito.

## Consecuencias

### Positivas

- **Durabilidad real**: las tareas sobreviven reinicios, recompilaciones y deploys, requisito de S8.2.
- **Escalabilidad horizontal**: con Postgres en producción, N instancias comparten el mismo estado y los ids los asigna la base de datos, eliminando la colisión de `nextId`.
- **Esquema versionado**: las migraciones de Prisma dejan un historial auditable de cambios estructurales y se aplican de forma reproducible en cualquier entorno.
- **Tipado end to end**: el cliente generado tipa consultas y resultados, alineado con el TypeScript estricto del proyecto.
- **Observabilidad de datos**: `npm run db:studio` permite inspeccionar y corregir datos sin tocar código.
- **Metadatos sin costo adicional**: `createdAt` y `updatedAt` quedan gestionados por el schema, algo que el `Map` no ofrecía.
- **Camino incremental de bajo riesgo**: al preservar la interfaz del store, la migración se limita a `lib/tasks.ts`, la instanciación del cliente y el `await` en las handlers; los tests siguen validando el mismo contrato.

### Negativas

- **Cambio de contrato síncrono a asíncrono**: aunque los nombres y semántica se conservan, cada llamador debe adoptar `await`. Es la parte del contrato que sí se rompe y obliga a tocar todas las handlers y todos los tests en la misma fase.
- **Divergencia entre motores**: SQLite en desarrollo y Postgres en producción no se comportan igual (concurrencia de escritura, sensibilidad a mayúsculas en comparaciones, tipos de fecha, restricciones). Prisma abstrae la mayoría de diferencias, pero no todas; los bugs específicos de Postgres solo aparecerán en staging o producción si no se agrega un entorno de verificación contra Postgres antes del release.
- **Tests más costosos**: la suite de Vitest hoy instancia `TaskStore` en memoria y corre en milisegundos. Con Prisma necesitará una base de datos por corrida (SQLite temporal o contenedor de Postgres), aislamiento entre tests (truncado o transacciones) y setup adicional en CI. La suite se vuelve más lenta y con más piezas móviles.
- **Paso de build adicional**: `npx prisma generate` pasa a ser obligatorio tras clonar el repo o cambiar el schema; olvidarlo produce errores de compilación confusos. Debe integrarse en `postinstall` o documentarse de forma prominente.
- **Gestión de conexiones en producción**: en entornos serverless o con muchas instancias, Postgres puede agotar conexiones; probablemente se requiera un pooler (PgBouncer, Neon, o el pooling del proveedor). Es complejidad operativa nueva que el `Map` no tenía.
- **Límites de SQLite en desarrollo**: SQLite admite un solo escritor a la vez; pruebas de concurrencia o cargas paralelas locales pueden arrojar `SQLITE_BUSY` y no representan el comportamiento de Postgres.
- **Dependencia y peso**: el proyecto queda acoplado al ciclo de versiones de Prisma (hoy Prisma 7, con su cambio de configuración vía `prisma.config.ts`) y suma tamaño de instalación y tiempo de arranque frente al store en memoria.
- **Operación de la base en producción**: aparecen responsabilidades nuevas que antes no existían: backups, aplicación de migraciones en el deploy, credenciales en variables de entorno y monitoreo de la base.
