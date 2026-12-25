import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { retryChargeAction } from "@/actions/orders";
import { ActionForm, SubmitButton } from "@/components/ActionForm";
import { CopyButton } from "@/components/CopyButton";
import { RefreshEvery } from "@/components/RefreshEvery";
import { StatusBadge } from "@/components/StatusBadge";
import { Totals } from "@/components/Totals";
import type { Order } from "@/generated/prisma/client";
import { formatCents } from "@/lib/money";
import { formatDateTime } from "@/lib/text";
import { findOrderForUser } from "@/server/orders";
import { paymentProvider } from "@/server/payments";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Pedido" };

function PixPanel({ order }: { order: Order }) {
  if (!order.pixPayload || !order.pixImage) {
    return (
      <section className="rounded-md border-2 border-ink bg-tee p-6">
        <h2 className="text-xl">O Pix não foi gerado</h2>
        <p className="mt-2">Seu pedido e o estoque estão guardados até {formatDateTime(order.expiresAt)}.</p>
        <ActionForm action={retryChargeAction.bind(null, order.id)} className="mt-4 grid justify-start gap-3">
          <SubmitButton pendingLabel="Gerando">Gerar o Pix de novo</SubmitButton>
        </ActionForm>
      </section>
    );
  }
  return (
    <section className="grid gap-6 rounded-md border-2 border-ink bg-tee p-6 sm:grid-cols-[13rem_1fr]">
      <RefreshEvery seconds={5} />
      <Image src={order.pixImage} alt="QR code do Pix" width={208} height={208} unoptimized className="rounded-md bg-white" />
      <div>
        <h2 className="text-xl">Pague {formatCents(order.totalCents)} no Pix</h2>
        <p className="mt-2">As peças ficam reservadas até {formatDateTime(order.expiresAt)}. Depois disso voltam para a loja.</p>
        <p className="mt-4 rounded-md bg-white p-3 text-sm break-all select-all">{order.pixPayload}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {paymentProvider.simulated && (
            <form action={`/api/pagamentos/${order.id}/simular`} method="post">
              <button type="submit" className="btn">
                Simular pagamento
              </button>
            </form>
          )}
          <CopyButton text={order.pixPayload} />
        </div>
        {paymentProvider.simulated && <p className="mt-3 text-sm">Este código não vale em nenhum banco. Use o botão para simular o Pix pago.</p>}
      </div>
    </section>
  );
}

const CLOSED_TEXT: Partial<Record<Order["status"], string>> = {
  EXPIRED: "O Pix venceu e as peças voltaram para a loja.",
  CANCELLED: "O pedido foi cancelado e as peças voltaram para a loja.",
  REFUNDED: "O pagamento foi devolvido.",
};

function Tracking({ order }: { order: Order }) {
  const steps: [string, Date | null][] = [
    ["Pedido feito", order.createdAt],
    ["Pix confirmado", order.paidAt],
    ["Enviado", order.shippedAt],
    ["Entregue", order.deliveredAt],
  ];
  const visible = order.closedAt ? steps.filter(([, date]) => date) : steps;
  return (
    <section>
      <h2 className="text-xl">Andamento</h2>
      <ol className="mt-4 grid gap-3">
        {visible.map(([label, date]) => (
          <li key={label} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`size-5 shrink-0 rounded-full border-2 border-ink ${date ? "bg-green" : "border-dashed bg-white"}`}
            />
            <span className={date ? "font-bold" : "text-muted"}>{label}</span>
            <span className="ml-auto text-sm">{date ? formatDateTime(date) : "ainda não"}</span>
          </li>
        ))}
      </ol>
      {order.closedAt && (
        <p className="mt-3 font-bold">
          {CLOSED_TEXT[order.status]} {formatDateTime(order.closedAt)}
        </p>
      )}
    </section>
  );
}

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/pedido/${id}`);
  const order = await findOrderForUser(id, user.id);
  if (!order) notFound();

  return (
    <div className="shell py-10">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-2xl">Pedido {order.number}</h1>
        <StatusBadge status={order.status} />
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem]">
        <div className="grid h-fit gap-10">
          {order.status === "PENDING" && <PixPanel order={order} />}
          <Tracking order={order} />
        </div>
        <aside aria-label="Itens do pedido" className="h-fit rounded-md border-2 border-ink bg-white p-5">
          <ul className="mb-4 grid gap-3 border-b-2 border-ink pb-4">
            {order.items.map((item) => (
              <li key={item.id} className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3">
                <Image src={item.image} alt="" width={56} height={56} />
                <span className="text-sm">
                  <strong className="block text-base leading-tight">{item.name}</strong>
                  {item.quantity} x tamanho {item.size}
                </span>
                <span className="tabular-nums">{formatCents(item.priceCents * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <Totals {...order} />
          <address className="perforated mt-5 pt-4 text-sm not-italic">
            <strong>{order.recipient}</strong>
            <br />
            {order.street}, {order.streetNumber}
            {order.complement && `, ${order.complement}`}
            <br />
            {order.district}, {order.city}/{order.state}, {order.postalCode}
          </address>
        </aside>
      </div>
      <Link href="/conta" className="link mt-10 inline-flex min-h-11 items-center">
        Ver todos os pedidos
      </Link>
    </div>
  );
}
