import Link from "next/link";
import { AdminTable } from "@/components/AdminTable";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCents } from "@/lib/money";
import { ORDER_STATUSES, STATUS_LABEL } from "@/lib/order-status";
import { formatDateTime } from "@/lib/text";
import { prisma } from "@/server/db";
import { expireStaleOrders } from "@/server/orders";
import { requireAdmin } from "@/server/session";

// shortcut: mostra os 100 pedidos mais recentes de cada situação, trocar por paginação quando passar disso
export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  await expireStaleOrders();
  const { situacao } = await searchParams;
  const status = ORDER_STATUSES.find((candidate) => candidate === situacao);
  const orders = await prisma.order.findMany({
    where: { status },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { email: true } }, _count: { select: { items: true } } },
  });
  return (
    <>
      <h1 className="text-xl">Pedidos</h1>
      <nav aria-label="Situação" className="mt-3 flex flex-wrap gap-x-4 text-sm">
        {[undefined, ...ORDER_STATUSES].map((option) => (
          <Link
            key={option ?? "todos"}
            href={option ? `/admin?situacao=${option}` : "/admin"}
            aria-current={option === status ? "page" : undefined}
            className="inline-flex min-h-11 items-center aria-[current]:font-bold aria-[current]:underline"
          >
            {option ? STATUS_LABEL[option] : "Todos"}
          </Link>
        ))}
      </nav>
      <AdminTable label="Pedidos" columns={["Pedido", "Data", "Conta", "Itens", "Situação", "Total"]} empty="Nenhum pedido nesta situação.">
        {orders.map((order) => (
          <tr key={order.id}>
            <td>
              <Link href={`/admin/pedidos/${order.id}`} className="link">
                {order.number}
              </Link>
            </td>
            <td className="whitespace-nowrap">{formatDateTime(order.createdAt)}</td>
            <td>{order.user.email}</td>
            <td>{order._count.items}</td>
            <td>
              <StatusBadge status={order.status} />
            </td>
            <td className="number">{formatCents(order.totalCents)}</td>
          </tr>
        ))}
      </AdminTable>
    </>
  );
}
