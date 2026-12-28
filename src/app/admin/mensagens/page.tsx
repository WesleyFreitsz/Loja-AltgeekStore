import type { Metadata } from "next";
import { AdminTable } from "@/components/AdminTable";
import { formatDateTime } from "@/lib/text";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Mensagens" };

export default async function AdminMessagesPage() {
  await requireAdmin();
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <>
      <h1 className="text-xl">Mensagens</h1>
      <AdminTable label="Mensagens" columns={["Data", "Nome", "E-mail", "Mensagem"]} empty="Nenhuma mensagem.">
        {messages.map(({ id, createdAt, name, email, message }) => (
          <tr key={id}>
            <td className="whitespace-nowrap">{formatDateTime(createdAt)}</td>
            <td>{name}</td>
            <td>{email}</td>
            <td className="min-w-80 whitespace-pre-wrap">{message}</td>
          </tr>
        ))}
      </AdminTable>
    </>
  );
}
