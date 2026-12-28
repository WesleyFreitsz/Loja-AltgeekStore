import type { Metadata } from "next";
import Image from "next/image";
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
    <div className="shell pt-9">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="min-w-0">
          <h1 className="title-cut text-2xl">Oi, {user.name.split(" ")[0]}</h1>
          <p className="mt-3 break-words">{user.email}</p>
        </div>
        <form action={logOutAction}>
          <SubmitButton className="btn btn-quiet">Sair da conta</SubmitButton>
        </form>
      </div>
      <section className="mt-12">
        <h2 className="text-xl">Pedidos</h2>
        {orders.length === 0 ? (
          <div className="press-mark mt-5 px-6 py-10 text-center">
            <Image src="/products/art/camiseta-so-os-loucos-sabem.webp" alt="" width={144} height={144} className="die-cut mx-auto mb-5 -rotate-6" />
            <p>Você ainda não fez nenhum pedido.</p>
            <Link href="/catalogo" className="btn mt-6">
              Ver o catálogo
            </Link>
          </div>
        ) : (
          <ul className="card mt-5 px-2 sm:px-3">
            {orders.map((order) => (
              <li key={order.id} className="perforated py-2 first:border-t-0">
                <Link
                  href={`/pedido/${order.id}`}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 rounded-md px-3 py-4 hover:bg-liner sm:grid-cols-[8rem_1fr_auto_8rem]"
                >
                  <strong className="text-lg">
                    Pedido {order.number}
                    <LinkPending />
                  </strong>
                  <span className="order-last col-span-full text-sm text-muted sm:order-none sm:col-span-1">
                    {formatDateTime(order.createdAt)}, {order.items.map((item) => item.name).join(", ")}
                  </span>
                  <StatusBadge status={order.status} />
                  <span className="font-bold tabular-nums sm:text-right">{formatCents(order.totalCents)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="mt-14">
        {favorites.length === 0 ? (
          <>
            <h2 className="text-xl">Favoritos</h2>
            <div className="press-mark mt-5 px-6 py-10 text-center">
              <Image src="/products/art/camiseta-kitsune-da-lua-rosa.webp" alt="" width={144} height={144} className="die-cut mx-auto mb-5 rotate-6" />
              <p>Nenhum favorito. Na página do produto, use o botão Guardar nos favoritos.</p>
            </div>
          </>
        ) : (
          <ProductSheet products={favorites} title={<h2 className="text-xl">Favoritos</h2>} />
        )}
      </section>
    </div>
  );
}
