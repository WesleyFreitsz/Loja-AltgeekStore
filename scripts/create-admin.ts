import { z } from "zod";
import { hashPassword } from "../src/server/auth";
import { prisma } from "../src/server/db";

const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = z
  .object({ ADMIN_EMAIL: z.string().trim().toLowerCase().pipe(z.email()), ADMIN_PASSWORD: z.string().min(12) })
  .parse(process.env);

const passwordHash = await hashPassword(password);
await prisma.user.upsert({
  where: { email },
  update: { passwordHash, role: "ADMIN", sessions: { deleteMany: {} } },
  create: { email, name: "Admin", passwordHash, role: "ADMIN" },
});
await prisma.$disconnect();
console.log(`${email} agora é admin.`);
