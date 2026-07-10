import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/lib/generated/prisma/client";

/**
 * Smoke test del schema de Prisma.
 *
 * Valida que el cliente generado y la migración inicial funcionan de punta a
 * punta contra una base SQLite temporal (no toca prisma/dev.db): crear una
 * tarea, leerla y verificar los defaults del modelo.
 */

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const migrationsDir = join(projectRoot, "prisma", "migrations");

describe("schema de Prisma (modelo Task)", () => {
  let dbDir: string;
  let prisma: PrismaClient;

  beforeAll(async () => {
    dbDir = mkdtempSync(join(tmpdir(), "task-api-prisma-"));
    const adapter = new PrismaBetterSqlite3({ url: `file:${join(dbDir, "test.db")}` });
    prisma = new PrismaClient({ adapter });

    // Aplica las migraciones en orden cronológico (el timestamp del nombre ordena).
    const migrations = readdirSync(migrationsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
    for (const migration of migrations) {
      const sql = readFileSync(join(migrationsDir, migration, "migration.sql"), "utf8");
      for (const statement of sql
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean)) {
        await prisma.$executeRawUnsafe(statement);
      }
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
    rmSync(dbDir, { recursive: true, force: true });
  });

  it("crea una tarea con defaults correctos (done=false, timestamps presentes)", async () => {
    const task = await prisma.task.create({ data: { title: "primera tarea" } });
    expect(task.id).toBe(1);
    expect(task.title).toBe("primera tarea");
    expect(task.done).toBe(false);
    expect(task.createdAt).toBeInstanceOf(Date);
    expect(task.updatedAt).toBeInstanceOf(Date);
  });

  it("asigna ids autoincrementales", async () => {
    const task = await prisma.task.create({ data: { title: "segunda tarea" } });
    expect(task.id).toBe(2);
  });

  it("lee una tarea por id", async () => {
    const task = await prisma.task.findUnique({ where: { id: 1 } });
    expect(task?.title).toBe("primera tarea");
    expect(await prisma.task.findUnique({ where: { id: 999 } })).toBeNull();
  });
});
