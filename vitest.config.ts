import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const databaseUrl = process.env.TEST_DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5434/postgres";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    globalSetup: "tests/database.ts",
    setupFiles: "tests/next.ts",
    env: { DATABASE_URL: databaseUrl, ASAAS_WEBHOOK_TOKEN: "token-de-teste" },
    pool: "forks",
    maxWorkers: 1,
    server: { deps: { inline: ["next"] } },
  },
});
