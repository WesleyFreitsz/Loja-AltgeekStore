import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

export default async function setup() {
  if (process.env.TEST_DATABASE_URL) return;
  const db = await PGlite.create();
  await db.exec(await readFile("prisma/migrations/20261225120000_init/migration.sql", "utf8"));
  const server = new PGLiteSocketServer({ db, port: 5434, host: "127.0.0.1", maxConnections: 20 });
  await server.start();
  return async () => {
    await server.stop();
    await db.close();
  };
}
