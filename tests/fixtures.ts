import { randomUUID } from "node:crypto";
import type { Role } from "@/generated/prisma/enums";
import { signUp } from "@/server/auth";
import { prisma } from "@/server/db";
import { placeOrder } from "@/server/orders";

export const NOT_FOUND = { digest: "NEXT_HTTP_ERROR_FALLBACK;404" };

export async function resetDatabase(): Promise<void> {
  await prisma.$executeRaw`TRUNCATE "User", "Product", "Coupon", "Order", "PaymentEvent", "LoginAttempt", "ContactMessage" CASCADE`;
}

export async function createCustomer(role: Role = "CUSTOMER") {
  const email = `${randomUUID()}@exemplo.com`;
  const { token } = await signUp({ name: "Bia", email, password: "senha-de-teste" });
  const user = await prisma.user.update({ where: { email }, data: { role } });
  return { id: user.id, email, token };
}

export async function createVariant(stock: number, priceCents = 89_90) {
  const slug = randomUUID();
  const product = await prisma.product.create({
    data: {
      slug,
      name: "Camiseta Kitsune da Lua Rosa",
      description: "Teste",
      searchText: "camiseta kitsune da lua rosa",
      priceCents,
      category: "TSHIRT",
      image: "/products/camiseta-kitsune-da-lua-rosa.webp",
      variants: { create: { size: "M", stock } },
    },
    include: { variants: true },
  });
  return { id: product.variants[0].id, productId: product.id, slug };
}

export const address = {
  recipient: "Bia Teste",
  postalCode: "86010-000",
  street: "Rua dos Adesivos",
  streetNumber: "12",
  complement: "",
  district: "Centro",
  city: "Londrina",
  state: "PR" as const,
};

export function buyOne(userId: string, variantId: string, quantity = 1) {
  return placeOrder(userId, { ...address, checkoutKey: randomUUID(), lines: [{ variantId, quantity }] });
}

export async function stockOf(variantId: string): Promise<number> {
  return (await prisma.variant.findUniqueOrThrow({ where: { id: variantId } })).stock;
}

export async function statusOf(orderId: string): Promise<string> {
  return (await prisma.order.findUniqueOrThrow({ where: { id: orderId } })).status;
}
