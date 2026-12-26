import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { retryChargeAction } from "@/actions/orders";
import { ActionForm, SubmitButton } from "@/components/ActionForm";
import { CopyButton } from "@/components/CopyButton";
import { BoxIcon, PaidIcon, ReceiptIcon, TruckIcon } from "@/components/icons";
import { RefreshEvery } from "@/components/RefreshEvery";
import { StatusBadge } from "@/components/StatusBadge";
import { Totals } from "@/components/Totals";
import type { Order, OrderItem } from "@/generated/prisma/client";
import { formatCents } from "@/lib/money";
import { formatDateTime } from "@/lib/text";
import { findOrderForUser } from "@/server/orders";
import { paymentProvider } from "@/server/payments";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Pedido" };

const PRINT_WINDOW_MS = 2 * 60_000;

const justPaid = ({ paidAt }: Order) => paidAt !== null && Date.now() - paidAt.getTime() < PRINT_WINDOW_MS;

function PixPanel({ order }: { order: Order }) {
  const head = (title: string) => (
    <div className="sheet-head">
      <h2 className="text-xl">{title}</h2>
      <span aria-hidden="true" className="hang-hole max-sm:hidden" />
    </div>
  );
  if (!order.pixPayload || !order.pixImage) {
    return (
      <section className="sheet">
        {head("O Pix não foi gerado")}
        <div className="px-3 py-6 sm:px-5">
          <p>Seu pedido e o estoque estão guardados até {formatDateTime(order.expiresAt)}.</p>
          <ActionForm action={retryChargeAction.bind(null, order.id)} className="mt-5 grid justify-start gap-3">
            <SubmitButton pendingLabel="Gerando">Gerar o Pix de novo</SubmitButton>
          </ActionForm>
        </div>
      </section>
    );
  }
  return (
    <section className="sheet">
      <RefreshEvery seconds={5} />
      {head(`Pague ${formatCents(order.totalCents)} no Pix`)}
      <div className="grid gap-7 px-3 py-7 sm:grid-cols-[14rem_1fr] sm:px-5">
        <Image
          src={order.pixImage}
          alt="QR code do Pix"
          width={208}
          height={208}
          unoptimized
          className="card h-auto w-full max-w-56 -rotate-2 justify-self-center p-3 sm:self-start"
        />
        <div className="min-w-0">
          <p>As peças ficam reservadas até {formatDateTime(order.expiresAt)}. Depois disso voltam para a loja.</p>
          <p className="input mt-5 font-print text-sm break-all select-all">{order.pixPayload}</p>
          <div className="mt-5 flex flex-wrap gap-4">
            {paymentProvider.simulated && (
              <form action={`/api/pagamentos/${order.id}/simular`} method="post">
                <button type="submit" className="btn">
                  Simular pagamento
                </button>
              </form>
            )}
            <CopyButton text={order.pixPayload} />
          </div>
          {paymentProvider.simulated && (
            <p className="mt-5 text-sm text-muted">Este código não vale em nenhum banco. Use o botão para simular o Pix pago.</p>
          )}
        </div>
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
  const steps = [
    { label: "Pedido feito", date: order.createdAt, Icon: ReceiptIcon, face: "#ffe45c" },
    { label: "Pix confirmado", date: order.paidAt, Icon: PaidIcon, face: "#7de8e0" },
    { label: "Enviado", date: order.shippedAt, Icon: TruckIcon, face: "#ffb8e0" },
    { label: "Entregue", date: order.deliveredAt, Icon: BoxIcon, face: "#cdb4f5" },
  ];
  const visible = order.closedAt ? steps.filter(({ date }) => date) : steps;
  return (
    <section className="sheet">
      <div className="sheet-head">
        <h2 className="text-xl">Andamento</h2>
        <span aria-hidden="true" className="hang-hole" />
      </div>
      <ol className="grid gap-6 px-3 py-7 sm:grid-cols-4 sm:gap-4 sm:px-5">
        {visible.map(({ label, date, Icon, face }) => (
          <li key={label} className="flex items-center gap-5 sm:flex-col sm:gap-4 sm:text-center">
            <span aria-hidden="true" className={`step-slot ${date ? "step-done odd:-rotate-6" : "step-todo"}`} style={{ "--face": face } as CSSProperties}>
              <Icon />
            </span>
            <span>
              <strong className="block leading-tight">{label}</strong>
              <span className="text-sm text-muted">{date ? formatDateTime(date) : "ainda não"}</span>
            </span>
          </li>
        ))}
      </ol>
      {order.closedAt && (
        <p className="perforated px-3 pt-4 pb-3 font-bold sm:px-5">
          {CLOSED_TEXT[order.status]} {formatDateTime(order.closedAt)}
        </p>
      )}
    </section>
  );
}

function Receipt({ order }: { order: Order & { items: OrderItem[] } }) {
  const paid = order.paidAt;
  return (
    <aside aria-label={paid ? "Comprovante" : "Itens do pedido"} className={paid ? "max-lg:order-first" : undefined}>
      {paid && <div aria-hidden="true" className="printer" />}
      <div className="receipt-window">
        <div className={`receipt ${justPaid(order) ? "receipt-printing" : ""}`}>
          <div className={`receipt-paper ${paid ? "" : "flat-top"}`}>
            <p className="text-center font-display text-xl">AltGeekStore</p>
            <p className="mt-1 text-center">
              Pedido {order.number}, {formatDateTime(order.createdAt)}
            </p>
            <ul className="receipt-rule mt-5 grid gap-4 py-5">
              {order.items.map((item) => (
                <li key={item.id} className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3">
                  <Image src={item.image} alt="" width={40} height={40} />
                  <span>
                    <strong className="block leading-tight">{item.name}</strong>
                    {item.quantity} x tamanho {item.size}
                  </span>
                  <span className="tabular-nums">{formatCents(item.priceCents * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="receipt-rule pt-5">
              <Totals {...order} />
            </div>
            {paid && (
              <p className="mt-6 text-center">
                <span className="rubber-stamp">Pago no Pix</span>
                <span className="mt-3 block">{formatDateTime(paid)}</span>
              </p>
            )}
            <address className="receipt-rule mt-6 pt-5 not-italic">
              <strong>{order.recipient}</strong>
              <br />
              {order.street}, {order.streetNumber}
              {order.complement && `, ${order.complement}`}
              <br />
              {order.district}, {order.city}/{order.state}, {order.postalCode}
            </address>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/pedido/${id}`);
  const order = await findOrderForUser(id, user.id);
  if (!order) notFound();

  return (
    <div className="shell pt-9">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <h1 className="title-cut text-2xl">Pedido {order.number}</h1>
        <StatusBadge status={order.status} />
      </div>
      <div className="mt-9 grid items-start gap-10 lg:grid-cols-[1fr_25rem] lg:gap-14">
        <div className="grid min-w-0 gap-12">
          {order.status === "PENDING" && <PixPanel order={order} />}
          <Tracking order={order} />
          <div>
            <Link href="/conta" className="btn btn-quiet">
              Ver todos os pedidos
            </Link>
          </div>
        </div>
        <Receipt order={order} />
      </div>
    </div>
  );
}
