import fs from "node:fs";
import { defineConfig } from "prisma/config";

// Prisma 7 no carga .env automáticamente desde prisma.config.ts.
if (fs.existsSync(".env")) {
  process.loadEnvFile(".env");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // Relativa a la raíz del proyecto: la base queda en prisma/dev.db.
    url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
  },
});
