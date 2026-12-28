import { beforeEach, expect, it } from "vitest";
import { addLine, loadCart, readCart, setQuantity } from "@/server/cart";
import { prisma } from "@/server/db";
import { createVariant, resetDatabase } from "./fixtures";
import { cookieJar } from "./next";

beforeEach(resetDatabase);

it("produto que saiu da loja avisa uma vez e some da sacola na próxima mudança", async () => {
  const [kept, hidden] = [await createVariant(5), await createVariant(5)];
  const lines = [kept.id, hidden.id, "apagado"].map((variantId) => ({ variantId, quantity: 2 }));
  cookieJar.set("cart", JSON.stringify({ lines, couponCode: "DEMO20" }));
  await prisma.product.update({ where: { id: hidden.productId }, data: { active: false } });
  expect((await loadCart(await readCart())).removedCount).toBe(2);

  await setQuantity(kept.id, 3);
  expect(await readCart()).toEqual({ lines: [{ variantId: kept.id, quantity: 3 }], couponCode: "DEMO20" });
});

it("vinte produtos que saíram da loja não impedem de colocar um novo", async () => {
  const lines = Array.from({ length: 20 }, (_, index) => ({ variantId: `apagado-${index}`, quantity: 1 }));
  cookieJar.set("cart", JSON.stringify({ lines }));
  const { id } = await createVariant(1);
  await addLine(id);
  expect((await readCart()).lines).toEqual([{ variantId: id, quantity: 1 }]);
});
