import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const MIGRATIONS = "prisma/migrations";

export default async function setup() {
  if (process.env.TEST_DATABASE_URL) return;
  const db = await PGlite.create();
  const files = (await readdir(MIGRATIONS, { recursive: true })).filter((file) => file.endsWith(".sql")).sort();
  for (const file of files) await db.exec(await readFile(`${MIGRATIONS}/${file}`, "utf8"));
  const server = new PGLiteSocketServer({ db, port: 5434, host: "127.0.0.1", maxConnections: 20 });
  await server.start();
  return async () => {
    await server.stop();
    await db.close();
  };
}
