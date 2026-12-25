import type { OrderStatus } from "@/generated/prisma/enums";
import { prisma } from "../db";
import { transitionOrder } from "../orders";

export interface PaymentEventInput {
  id: string;
  type: string;
  orderId: string;
  amountCents: number;
}

const STATUS_BY_EVENT: Partial<Record<string, OrderStatus>> = {
  PAYMENT_CONFIRMED: "PAID",
  PAYMENT_RECEIVED: "PAID",
  PAYMENT_OVERDUE: "EXPIRED",
  PAYMENT_DELETED: "CANCELLED",
  PAYMENT_REFUNDED: "REFUNDED",
};

export async function handlePaymentEvent(event: PaymentEventInput): Promise<"applied" | "ignored" | "duplicate"> {
  const { id, type, orderId, amountCents } = event;
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.paymentEvent.createMany({
      data: [{ id, type, orderId, applied: false }],
      skipDuplicates: true,
    });
    if (count === 0) return "duplicate";
    const status = STATUS_BY_EVENT[type];
    if (!status || !(await transitionOrder(tx, orderId, status, { totalCents: amountCents }))) return "ignored";
    await tx.paymentEvent.update({ where: { id }, data: { applied: true } });
    return "applied";
  });
}
