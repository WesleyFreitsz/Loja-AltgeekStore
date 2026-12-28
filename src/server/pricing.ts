import type { CouponType } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";
import { formatCents } from "@/lib/money";
import { AppError } from "./errors";

export const SHIPPING_CENTS = 19_90;
export const FREE_SHIPPING_FROM_CENTS = 200_00;

interface PricedLine {
  priceCents: number;
  quantity: number;
}

export function sumLines(lines: PricedLine[]): number {
  return lines.reduce((sum, line) => sum + line.priceCents * line.quantity, 0);
}

export function priceOrder(lines: PricedLine[], coupon: { type: CouponType; value: number } | null) {
  const subtotalCents = sumLines(lines);
  const rawDiscount = !coupon ? 0 : coupon.type === "PERCENT" ? Math.floor((subtotalCents * coupon.value) / 100) : coupon.value;
  const discountCents = Math.min(rawDiscount, subtotalCents);
  const shippingCents = subtotalCents >= FREE_SHIPPING_FROM_CENTS ? 0 : SHIPPING_CENTS;
  return { subtotalCents, discountCents, shippingCents, totalCents: subtotalCents - discountCents + shippingCents };
}

export async function findValidCoupon(db: Prisma.TransactionClient, code: string, subtotalCents: number) {
  const coupon = await db.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.active || (coupon.expiresAt && coupon.expiresAt < new Date())) {
    throw new AppError(`O cupom ${code} não existe ou já venceu.`);
  }
  if (subtotalCents < coupon.minSubtotalCents) {
    throw new AppError(`O cupom ${code} vale a partir de ${formatCents(coupon.minSubtotalCents)} em produtos.`);
  }
  return coupon;
}
