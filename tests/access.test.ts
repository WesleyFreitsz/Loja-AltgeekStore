import { beforeEach, describe, expect, it } from "vitest";
import * as adminActions from "@/actions/admin";
import { logIn } from "@/server/auth";
import { prisma } from "@/server/db";
import { createCustomer, createVariant, NOT_FOUND, resetDatabase, stockOf } from "./fixtures";
import { cookieJar } from "./next";

type Page = { default: (props: object) => Promise<unknown> };
const adminPages = import.meta.glob<Page>("../src/app/admin/**/page.tsx");

beforeEach(resetDatabase);

describe("admin", () => {
  it("toda ação e toda página respondem 404 para quem não tem o papel", async () => {
    cookieJar.set("session", (await createCustomer()).token);
    const props = { params: Promise.resolve({ id: "x" }), searchParams: Promise.resolve({}) };

    for (const action of Object.values(adminActions)) {
      await expect(Reflect.apply(action, null, ["x", "x", new FormData(), new FormData()])).rejects.toMatchObject(NOT_FOUND);
    }
    expect(Object.keys(adminPages).length).toBeGreaterThan(5);
    for (const load of Object.values(adminPages)) {
      await expect((await load()).default(props)).rejects.toMatchObject(NOT_FOUND);
    }
  });

  it("salvar produto soma a diferença do estoque e não apaga venda feita durante a edição", async () => {
    cookieJar.set("session", (await createCustomer("ADMIN")).token);
    const variant = await createVariant(10);
    await prisma.variant.update({ where: { id: variant.id }, data: { stock: { decrement: 1 } } });
    const form = new FormData();
    const fields = {
      name: "Camiseta Lámen",
      description: "Nova",
      details: "Algodão",
      price: "99,90",
      category: "TSHIRT",
      image: "/products/camiseta-lamen.svg",
      "stock-M": "15",
      "previous-M": "10",
    };
    for (const [name, value] of Object.entries(fields)) form.set(name, value);
    expect(await adminActions.saveProductAction(variant.productId, {}, form)).toEqual({ success: "Produto salvo." });
    expect(await stockOf(variant.id)).toBe(14);
    expect(await prisma.product.findFirst()).toMatchObject({ priceCents: 99_90, active: false });
  });
});

it("trava o login depois de cinco senhas erradas, mesmo com a senha certa na sexta", async () => {
  const { email } = await createCustomer();
  for (let attempt = 0; attempt < 5; attempt++) {
    await expect(logIn({ email, password: "errada" }, "local")).rejects.toThrow("não conferem");
  }
  await expect(logIn({ email, password: "senha-de-teste" }, "local")).rejects.toThrow("Muitas tentativas");
});
