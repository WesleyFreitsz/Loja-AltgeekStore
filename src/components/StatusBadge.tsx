import type { OrderStatus } from "@/generated/prisma/enums";
import { STATUS_LABEL } from "@/lib/order-status";

const FACE: Record<OrderStatus, string> = {
  PENDING: "[--face:var(--color-tee)]",
  PAID: "[--face:var(--color-accessory)]",
  SHIPPED: "[--face:var(--color-hoodie)]",
  DELIVERED: "[--face:#a5e3b8]",
  CANCELLED: "[--face:#e9e2ef]",
  EXPIRED: "[--face:#e9e2ef]",
  REFUNDED: "[--face:#e9e2ef]",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`vinyl ${FACE[status]}`}>{STATUS_LABEL[status]}</span>;
}
