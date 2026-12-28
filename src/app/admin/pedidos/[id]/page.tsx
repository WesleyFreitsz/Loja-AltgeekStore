import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { advanceOrderAction } from "@/actions/admin";
import { ActionForm, SubmitButton } from "@/components/ActionForm";
import { AdminTable } from "@/components/AdminTable";
import { StatusBadge } from "@/components/StatusBadge";
import { Totals } from "@/components/Totals";
import { formatCents } from "@/lib/money";
import { ADMIN_STEPS } from "@/lib/order-status";
import { formatDateTime } from "@/lib/text";
import { prisma } from "@/server/db";
import { expireStaleOrders } from "@/server/orders";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Pedido" };

export default async function AdminOrderPage({ params }: PageProps<"/admin/pedidos/[id]">) {
  await requireAdmin();
  await expireStaleOrders();
  const { id } = await params;
  const [order, events] = await Promise.all([
    prisma.order.findUnique({ where: { id }, include: { items: true, user: { select: { name: true, email: true } } } }),
    prisma.paymentEvent.findMany({ where: { orderId: id }, orderBy: { receivedAt: "asc" } }),
  ]);
  if (!order) notFound();
  const step = ADMIN_STEPS[order.status];
  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-xl">Pedido {order.number}</h1>
        <StatusBadge status={order.status} />
        <span className="text-sm text-muted">{formatDateTime(order.createdAt)}</span>
      </div>
      {step && (
        <ActionForm key={step.to} action={advanceOrderAction.bind(null, order.id, step.to)} className="mt-4 grid justify-start gap-2">
          <SubmitButton pendingLabel="Salvando">{step.label}</SubmitButton>
        </ActionForm>
      )}
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div>
          <h2 className="text-lg">Itens</h2>
          <AdminTable label="Itens" columns={["Produto", "Tamanho", "Preço", "Quantidade", "Soma"]} empty="Sem itens.">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.size}</td>
                <td className="number">{formatCents(item.priceCents)}</td>
                <td>{item.quantity}</td>
                <td className="number">{formatCents(item.priceCents * item.quantity)}</td>
              </tr>
            ))}
          </AdminTable>
          <h2 className="mt-8 text-lg">Avisos de pagamento</h2>
          <AdminTable label="Avisos de pagamento" columns={["Recebido", "Tipo", "Resultado"]} empty="Nenhum aviso recebido.">
            {events.map((event) => (
              <tr key={event.id}>
                <td>{formatDateTime(event.receivedAt)}</td>
                <td>{event.type}</td>
                <td>{event.applied ? "Aplicado" : "Ignorado: não valia para a situação do pedido"}</td>
              </tr>
            ))}
          </AdminTable>
        </div>
        <div className="card grid h-fit gap-6 p-5 text-sm">
          <Totals {...order} />
          <address className="not-italic">
            <strong>{order.recipient}</strong>
            <br />
            {order.street}, {order.streetNumber} {order.complement}
            <br />
            {order.district}, {order.city}/{order.state}, {order.postalCode}
          </address>
          <p>
            Conta: {order.user.name}, {order.user.email}
          </p>
        </div>
      </div>
    </>
  );
}
