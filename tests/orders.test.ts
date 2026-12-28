import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { checkoutAction } from "@/actions/orders";
import { POST as simulate } from "@/app/api/pagamentos/[orderId]/simular/route";
import OrderPage from "@/app/(loja)/pedido/[id]/page";
import { prisma } from "@/server/db";
import { expireStaleOrders, findOrderForUser, placeOrder } from "@/server/orders";
import { address, buyOne, createCustomer, createVariant, NOT_FOUND, resetDatabase, statusOf, stockOf } from "./fixtures";
import { cookieJar } from "./next";

beforeEach(resetDatabase);

describe("checkout", () => {
  it("ignora preço e total adulterados e cobra o que está no banco", async () => {
    const customer = await createCustomer();
    const variant = await createVariant(3);
    await prisma.coupon.create({ data: { code: "GEEK10", type: "PERCENT", value: 10 } });
    cookieJar.set("session", customer.token);
    cookieJar.set(
      "cart",
      JSON.stringify({ lines: [{ variantId: variant.id, quantity: 2, priceCents: 1 }], couponCode: "GEEK10", totalCents: 1 }),
    );
    const form = new FormData();
    for (const [name, value] of Object.entries({ ...address, checkoutKey: randomUUID(), totalCents: "1", priceCents: "1" })) {
      form.set(name, value);
    }

    await expect(checkoutAction({}, form)).rejects.toMatchObject({ digest: expect.stringContaining("/pedido/") });

    const order = await prisma.order.findFirstOrThrow({ include: { items: true } });
    expect(order).toMatchObject({ subtotalCents: 179_80, discountCents: 17_98, shippingCents: 19_90, totalCents: 181_72 });
    expect(order.items[0]).toMatchObject({ name: "Camiseta Kitsune da Lua Rosa", size: "M", priceCents: 89_90, quantity: 2 });
    expect(order.chargeId).toBe(`sim_${order.id}`);
    expect(await stockOf(variant.id)).toBe(1);
  });

  it("vende a última unidade para um só comprador", async () => {
    const variant = await createVariant(1);
    const buyers = await Promise.all([createCustomer(), createCustomer()]);
    const results = await Promise.allSettled(buyers.map((buyer) => buyOne(buyer.id, variant.id)));
    expect(results.map((result) => result.status).sort()).toEqual(["fulfilled", "rejected"]);
    expect(await stockOf(variant.id)).toBe(0);
    expect(await prisma.order.count()).toBe(1);
  });

  it("devolve a reserva inteira quando um dos itens não tem estoque", async () => {
    const { id: userId } = await createCustomer();
    const [available, soldOut] = [await createVariant(5), await createVariant(0)];
    const lines = [available, soldOut].map(({ id }) => ({ variantId: id, quantity: 1 }));
    await expect(placeOrder(userId, { ...address, checkoutKey: randomUUID(), lines })).rejects.toThrow("não há mais");
    expect(await stockOf(available.id)).toBe(5);
  });

  it("clique duplo na última unidade gera um pedido só e não acusa falta de estoque", async () => {
    const { id: userId } = await createCustomer();
    const variant = await createVariant(1);
    const input = { ...address, checkoutKey: randomUUID(), lines: [{ variantId: variant.id, quantity: 1 }] };
    const [first, second] = await Promise.all([placeOrder(userId, input), placeOrder(userId, input)]);
    expect(second.id).toBe(first.id);
    expect(await stockOf(variant.id)).toBe(0);
  });
});

it("pedido vencido devolve o estoque uma vez só", async () => {
  const { id: userId } = await createCustomer();
  const variant = await createVariant(4);
  const order = await buyOne(userId, variant.id, 3);
  expect(await stockOf(variant.id)).toBe(1);
  await prisma.order.update({ where: { id: order.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
  await Promise.all([expireStaleOrders(), expireStaleOrders()]);
  expect(await statusOf(order.id)).toBe("EXPIRED");
  expect(await stockOf(variant.id)).toBe(4);
});

describe("pedido de outra pessoa", () => {
  it("responde 404 na página e na simulação de pagamento", async () => {
    const [owner, stranger] = [await createCustomer(), await createCustomer()];
    const order = await buyOne(owner.id, (await createVariant(1)).id);
    cookieJar.set("session", stranger.token);

    expect(await findOrderForUser(order.id, stranger.id)).toBeNull();
    await expect(OrderPage({ params: Promise.resolve({ id: order.id }) })).rejects.toMatchObject(NOT_FOUND);
    const response = await simulate(new Request("http://loja"), { params: Promise.resolve({ orderId: order.id }) });
    expect(response.status).toBe(404);
    expect(await statusOf(order.id)).toBe("PENDING");
  });

  it("o dono paga pela simulação", async () => {
    const owner = await createCustomer();
    const order = await buyOne(owner.id, (await createVariant(1)).id);
    cookieJar.set("session", owner.token);
    const response = await simulate(new Request("http://loja"), { params: Promise.resolve({ orderId: order.id }) });
    expect(response.status).toBe(303);
    expect(await statusOf(order.id)).toBe("PAID");
  });
});
