import type { OrderStatus } from "@/generated/prisma/enums";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Aguardando Pix",
  PAID: "Pago",
  SHIPPED: "Enviado",
  DELIVERED: "Entregue",
  CANCELLED: "Cancelado",
  EXPIRED: "Pix vencido",
  REFUNDED: "Devolvido",
};

export const ORDER_STATUSES = Object.keys(STATUS_LABEL) as OrderStatus[];

export const TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ["PAID", "CANCELLED", "EXPIRED"],
  PAID: ["SHIPPED", "REFUNDED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
  EXPIRED: [],
  REFUNDED: [],
};

export const ADMIN_STEPS: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  PENDING: { to: "CANCELLED", label: "Cancelar e devolver o estoque" },
  PAID: { to: "SHIPPED", label: "Marcar como enviado" },
  SHIPPED: { to: "DELIVERED", label: "Marcar como entregue" },
};
