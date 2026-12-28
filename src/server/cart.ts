import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "./db";
import { AppError } from "./errors";
import { findValidCoupon, priceOrder, sumLines } from "./pricing";

const COOKIE = "cart";
export const MAX_PER_LINE = 10;
const MAX_LINES = 20;

const cartSchema = z.object({
  lines: z
    .array(z.object({ variantId: z.string(), quantity: z.number().int().min(1).max(MAX_PER_LINE) }))
    .max(MAX_LINES),
  couponCode: z.string().max(20).optional(),
});

export type Cart = z.infer<typeof cartSchema>;
export type CartLine = Cart["lines"][number];

const couponCodeSchema = z.string().trim().toUpperCase().min(1).max(20);

export async function readCart(): Promise<Cart> {
  const raw = (await cookies()).get(COOKIE)?.value;
  try {
    return cartSchema.parse(JSON.parse(raw ?? ""));
  } catch {
    return { lines: [] };
  }
}

async function readSellingCart(): Promise<Cart> {
  const cart = await readCart();
  const { lines } = await loadCart(cart);
  return { ...cart, lines: lines.map(({ variantId, quantity }) => ({ variantId, quantity })) };
}

async function writeCart(cart: Cart): Promise<void> {
  (await cookies()).set(COOKIE, JSON.stringify(cart), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
}

export async function clearCart(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function addLine(variantId: string): Promise<void> {
  const variant = await prisma.variant.findFirst({ where: { id: variantId, stock: { gt: 0 }, product: { active: true } } });
  if (!variant) throw new AppError("Este tamanho acabou agora há pouco. Escolha outro.");
  const cart = await readSellingCart();
  const line = cart.lines.find((candidate) => candidate.variantId === variantId);
  if (line) line.quantity = Math.min(line.quantity + 1, variant.stock, MAX_PER_LINE);
  else if (cart.lines.length === MAX_LINES) throw new AppError(`A sacola aceita até ${MAX_LINES} itens diferentes.`);
  else cart.lines.push({ variantId, quantity: 1 });
  await writeCart(cart);
}

export async function setQuantity(variantId: string, quantity: number): Promise<void> {
  const cart = await readSellingCart();
  const lines = cart.lines
    .map((line) => (line.variantId === variantId ? { variantId, quantity: Math.min(quantity, MAX_PER_LINE) } : line))
    .filter((line) => line.quantity > 0);
  await writeCart({ ...cart, lines });
}

export async function applyCoupon(input: unknown): Promise<string> {
  const code = couponCodeSchema.parse(input);
  const cart = await readCart();
  const { lines } = await loadCart(cart);
  await findValidCoupon(prisma, code, sumLines(lines));
  await writeCart({ ...cart, couponCode: code });
  return code;
}

export async function removeCoupon(): Promise<void> {
  const { lines } = await readCart();
  await writeCart({ lines });
}

export async function loadCart(cart: Cart) {
  const variants = await prisma.variant.findMany({
    where: { id: { in: cart.lines.map((line) => line.variantId) }, product: { active: true } },
    include: { product: true },
  });
  const lines = cart.lines.flatMap(({ variantId, quantity }) => {
    const variant = variants.find(({ id }) => id === variantId);
    if (!variant) return [];
    const { name, slug, image, category, priceCents } = variant.product;
    return [{ variantId, quantity, size: variant.size, stock: variant.stock, name, slug, image, category, priceCents }];
  });
  let coupon = null;
  let couponProblem: string | undefined;
  if (cart.couponCode && lines.length > 0) {
    try {
      coupon = await findValidCoupon(prisma, cart.couponCode, sumLines(lines));
    } catch (error) {
      if (!(error instanceof AppError)) throw error;
      couponProblem = error.message;
    }
  }
  return {
    lines,
    removedCount: cart.lines.length - lines.length,
    couponCode: cart.couponCode,
    couponProblem,
    totals: priceOrder(lines, coupon),
    canCheckout: lines.length > 0 && !couponProblem && lines.every((line) => line.quantity <= line.stock),
  };
}
