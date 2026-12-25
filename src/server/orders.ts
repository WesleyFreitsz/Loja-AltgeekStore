import { z } from "zod";
import type { Order, Prisma } from "@/generated/prisma/client";
import type { OrderStatus } from "@/generated/prisma/enums";
import { ADMIN_STEPS, ORDER_STATUSES, TRANSITIONS } from "@/lib/order-status";
import type { CartLine } from "./cart";
import { prisma } from "./db";
import { AppError, isUniqueViolation } from "./errors";
import { paymentProvider } from "./payments";
import { findValidCoupon, priceOrder, sumLines } from "./pricing";

const PAYMENT_WINDOW_MS = 30 * 60 * 1000;

const STATES = [
  "AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO", "MA", "MG", "MS", "MT", "PA",
  "PB", "PE", "PI", "PR", "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO",
] as const;

const requiredText = (max: number) => z.string().trim().min(1, "Preencha este campo").max(max, `Use até ${max} caracteres`);

export const checkoutSchema = z.object({
  checkoutKey: z.uuid(),
  recipient: requiredText(80),
  postalCode: z.string().trim().regex(/^\d{5}-?\d{3}$/, "O CEP tem 8 números, como 86010-000"),
  street: requiredText(120),
  streetNumber: requiredText(10),
  complement: z.string().trim().max(60, "Use até 60 caracteres"),
  district: requiredText(60),
  city: requiredText(60),
  state: z.string().trim().toUpperCase().pipe(z.enum(STATES, "Use a sigla do estado, como PR")),
});

const TIMESTAMP_OF: Partial<Record<OrderStatus, "paidAt" | "shippedAt" | "deliveredAt" | "closedAt">> = {
  PAID: "paidAt",
  SHIPPED: "shippedAt",
  DELIVERED: "deliveredAt",
  CANCELLED: "closedAt",
  EXPIRED: "closedAt",
  REFUNDED: "closedAt",
};

const RETURNS_STOCK: readonly OrderStatus[] = ["CANCELLED", "EXPIRED", "REFUNDED"];

export async function transitionOrder(
  tx: Prisma.TransactionClient,
  orderId: string,
  to: OrderStatus,
  guard: { totalCents?: number } = {},
): Promise<boolean> {
  const from = ORDER_STATUSES.filter((status) => TRANSITIONS[status].includes(to));
  const timestamp = TIMESTAMP_OF[to];
  const { count } = await tx.order.updateMany({
    where: { id: orderId, status: { in: from }, ...guard },
    data: { status: to, ...(timestamp && { [timestamp]: new Date() }) },
  });
  if (count === 0) return false;
  if (RETURNS_STOCK.includes(to)) {
    const items = await tx.orderItem.findMany({
      where: { orderId, variantId: { not: null } },
      orderBy: { variantId: "asc" },
    });
    for (const { variantId, quantity } of items) {
      if (variantId) await tx.variant.updateMany({ where: { id: variantId }, data: { stock: { increment: quantity } } });
    }
  }
  return true;
}

async function closeOrder(order: Pick<Order, "id" | "chargeId">, to: "CANCELLED" | "EXPIRED"): Promise<boolean> {
  const closed = await prisma.$transaction((tx) => transitionOrder(tx, order.id, to));
  if (closed && order.chargeId) {
    await paymentProvider.cancelCharge(order.chargeId).catch((error: unknown) => console.error(error));
  }
  return closed;
}

// shortcut: os pedidos vencem quando alguém consulta estoque ou pedido, trocar por cron quando o volume crescer
export async function expireStaleOrders(): Promise<void> {
  const stale = await prisma.order.findMany({
    where: { status: "PENDING", expiresAt: { lt: new Date() } },
    select: { id: true, chargeId: true },
    take: 50,
  });
  for (const order of stale) await closeOrder(order, "EXPIRED");
}

interface PlaceOrderInput extends z.infer<typeof checkoutSchema> {
  lines: CartLine[];
  couponCode?: string;
}

async function reserveStockAndSave(userId: string, input: PlaceOrderInput): Promise<Order> {
  const { lines, couponCode, checkoutKey, ...address } = input;
  return prisma.$transaction(async (tx) => {
    const variants = await tx.variant.findMany({
      where: { id: { in: lines.map((line) => line.variantId) }, product: { active: true } },
      include: { product: true },
    });
    const items = lines
      .map(({ variantId, quantity }) => {
        const variant = variants.find(({ id }) => id === variantId);
        if (!variant) throw new AppError("Um item do carrinho saiu da loja. Volte ao carrinho e confira.");
        const { name, image, priceCents } = variant.product;
        return { variantId, quantity, name, image, priceCents, size: variant.size };
      })
      .sort((a, b) => a.variantId.localeCompare(b.variantId));
    const coupon = couponCode ? await findValidCoupon(tx, couponCode, sumLines(items)) : null;
    for (const { variantId, quantity, name, size } of items) {
      const { count } = await tx.variant.updateMany({
        where: { id: variantId, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (count === 0) throw new AppError(`${name}, tamanho ${size}: não há mais ${quantity} no estoque.`);
    }
    return tx.order.create({
      data: {
        ...address,
        ...priceOrder(items, coupon),
        checkoutKey,
        userId,
        couponCode: coupon?.code,
        expiresAt: new Date(Date.now() + PAYMENT_WINDOW_MS),
        items: { create: items },
      },
    });
  });
}

export async function ensureCharge(order: Order): Promise<void> {
  if (order.status !== "PENDING" || order.chargeId) return;
  const charge = await paymentProvider.createCharge({
    idempotencyKey: order.id,
    orderNumber: order.number,
    amountCents: order.totalCents,
    expiresAt: order.expiresAt,
  });
  await prisma.order.updateMany({ where: { id: order.id, chargeId: null }, data: charge });
}

export async function placeOrder(userId: string, input: PlaceOrderInput): Promise<Order> {
  const findPlaced = () => prisma.order.findFirst({ where: { checkoutKey: input.checkoutKey, userId } });
  const placed = await findPlaced();
  if (placed) return placed;
  if (input.lines.length === 0) throw new AppError("Seu carrinho está vazio.");
  await expireStaleOrders();
  let order: Order;
  try {
    order = await reserveStockAndSave(userId, input);
  } catch (error) {
    const winner = isUniqueViolation(error) && (await findPlaced());
    if (winner) return winner;
    throw error;
  }
  await ensureCharge(order).catch((error: unknown) => console.error(error));
  return order;
}

export async function findOrderForUser(orderId: string, userId: string) {
  await expireStaleOrders();
  return prisma.order.findFirst({ where: { id: orderId, userId }, include: { items: true } });
}

export async function listOrdersOfUser(userId: string) {
  await expireStaleOrders();
  return prisma.order.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, include: { items: true } });
}

function applyStep(order: Order, to: OrderStatus): Promise<boolean> {
  return to === "CANCELLED" ? closeOrder(order, to) : prisma.$transaction((tx) => transitionOrder(tx, order.id, to));
}

export async function advanceOrder(orderId: string, to: string): Promise<void> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  const step = order && ADMIN_STEPS[order.status]?.to;
  if (!step || step !== to || !(await applyStep(order, step))) {
    throw new AppError("O pedido já mudou de situação. Recarregue a página.");
  }
}
