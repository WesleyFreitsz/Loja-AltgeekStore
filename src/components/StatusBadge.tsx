import type { OrderStatus } from "@/generated/prisma/enums";
import { STATUS_LABEL } from "@/lib/order-status";

const COLOR: Record<OrderStatus, string> = {
  PENDING: "bg-tee",
  PAID: "bg-accessory",
  SHIPPED: "bg-hoodie",
  DELIVERED: "bg-green text-white",
  CANCELLED: "bg-white",
  EXPIRED: "bg-white",
  REFUNDED: "bg-white",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block rounded-sm border-2 border-ink px-2 py-0.5 text-sm font-bold whitespace-nowrap ${COLOR[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}
