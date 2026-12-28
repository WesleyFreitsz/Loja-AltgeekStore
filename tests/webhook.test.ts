import { beforeEach, expect, it } from "vitest";
import { POST } from "@/app/api/webhooks/asaas/route";
import { prisma } from "@/server/db";
import { buyOne, createCustomer, createVariant, resetDatabase, statusOf, stockOf } from "./fixtures";

beforeEach(resetDatabase);

async function setUpOrder() {
  const variant = await createVariant(2);
  const order = await buyOne((await createCustomer()).id, variant.id);
  const send = (id: string, event: string, { token = "token-de-teste", value = order.totalCents / 100 } = {}) =>
    POST(
      new Request("http://loja/api/webhooks/asaas", {
        method: "POST",
        headers: { "asaas-access-token": token },
        body: JSON.stringify({ id, event, payment: { externalReference: order.id, value } }),
      }),
    );
  return { variant, order, send };
}

it("recusa token errado sem tocar no pedido", async () => {
  const { order, send } = await setUpOrder();
  expect((await send("evt_1", "PAYMENT_RECEIVED", { token: "outro" })).status).toBe(401);
  expect(await statusOf(order.id)).toBe("PENDING");
  expect(await prisma.paymentEvent.count()).toBe(0);
});

it("aplica o mesmo evento uma vez só, mesmo em paralelo", async () => {
  const { variant, order, send } = await setUpOrder();
  await send("evt_1", "PAYMENT_RECEIVED");
  const responses = await Promise.all([send("evt_2", "PAYMENT_REFUNDED"), send("evt_2", "PAYMENT_REFUNDED")]);
  const results = await Promise.all(responses.map((response) => response.json()));
  expect(results.map(({ result }) => result).sort()).toEqual(["applied", "duplicate"]);
  expect(await statusOf(order.id)).toBe("REFUNDED");
  expect(await stockOf(variant.id)).toBe(2);
});

it("ignora transição inválida: vencimento atrasado não derruba pedido pago", async () => {
  const { variant, order, send } = await setUpOrder();
  await send("evt_1", "PAYMENT_RECEIVED");
  expect(await (await send("evt_2", "PAYMENT_OVERDUE")).json()).toEqual({ result: "ignored" });
  expect(await statusOf(order.id)).toBe("PAID");
  expect(await stockOf(variant.id)).toBe(1);
});

it("não marca como pago quando o valor recebido é outro", async () => {
  const { order, send } = await setUpOrder();
  await send("evt_1", "PAYMENT_RECEIVED", { value: 0.01 });
  expect(await statusOf(order.id)).toBe("PENDING");
});
