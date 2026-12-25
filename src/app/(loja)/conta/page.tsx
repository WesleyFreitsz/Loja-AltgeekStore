import type { Metadata } from "next";
import Link from "next/link";
import { logOutAction } from "@/actions/account";
import { SubmitButton } from "@/components/ActionForm";
import { LinkPending } from "@/components/LinkPending";
import { ProductSheet } from "@/components/ProductSheet";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCents } from "@/lib/money";
import { formatDateTime } from "@/lib/text";
import { listOrdersOfUser } from "@/server/orders";
import { listFavorites } from "@/server/products";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Conta" };

export default async function AccountPage() {
  const user = await requireUser("/conta");
  const [orders, favorites] = await Promise.all([listOrdersOfUser(user.id), listFavorites(user.id)]);
  return (
    <div className="shell py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl">Oi, {user.name.split(" ")[0]}</h1>
          <p className="mt-2">{user.email}</p>
        </div>
        <form action={logOutAction}>
          <SubmitButton className="btn btn-quiet">Sair da conta</SubmitButton>
        </form>
      </div>
      <section className="mt-10">
        <h2 className="text-xl">Pedidos</h2>
        {orders.length === 0 ? (
          <p className="mt-3">Você ainda não fez nenhum pedido.</p>
        ) : (
          <ul className="mt-4 border-t-2 border-ink">
            {orders.map((order) => (
              <li key={order.id} className="border-b-2 border-ink">
                <Link
                  href={`/pedido/${order.id}`}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-4 hover:text-magenta sm:grid-cols-[8rem_1fr_auto_8rem]"
                >
                  <strong className="text-lg">
                    Pedido {order.number}
                    <LinkPending />
                  </strong>
                  <span className="order-last col-span-full text-sm sm:order-none sm:col-span-1">
                    {formatDateTime(order.createdAt)}, {order.items.map((item) => item.name).join(", ")}
                  </span>
                  <StatusBadge status={order.status} />
                  <span className="text-right font-bold tabular-nums">{formatCents(order.totalCents)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="mt-12">
        {favorites.length === 0 ? (
          <>
            <h2 className="text-xl">Favoritos</h2>
            <p className="mt-3">Nenhum favorito. Na página do produto, use o botão Guardar nos favoritos.</p>
          </>
        ) : (
          <ProductSheet products={favorites} title={<h2 className="text-xl">Favoritos</h2>} />
        )}
      </section>
    </div>
  );
}
