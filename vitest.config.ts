import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
  resolve: {
    // Resuelve el alias `@/` igual que tsconfig (apunta a la raíz del proyecto),
    // necesario para importar route handlers que hacen `import ... from "@/..."`.
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
});
