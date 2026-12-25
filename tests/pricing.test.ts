import { describe, expect, it } from "vitest";
import { sheetLayout } from "@/lib/catalog";
import { centsFromInput } from "@/lib/money";
import { safeReturnPath } from "@/lib/return-path";
import { priceOrder } from "@/server/pricing";

describe("total do pedido em centavos", () => {
  it("aplica cupom percentual arredondando o desconto para baixo", () => {
    expect(priceOrder([{ priceCents: 89_99, quantity: 1 }], { type: "PERCENT", value: 15 })).toEqual({
      subtotalCents: 89_99,
      discountCents: 13_49,
      shippingCents: 19_90,
      totalCents: 96_40,
    });
  });

  it("dá frete grátis a partir de R$ 200 em produtos, antes do cupom", () => {
    const { shippingCents, totalCents } = priceOrder([{ priceCents: 100_00, quantity: 2 }], { type: "FIXED", value: 20_00 });
    expect({ shippingCents, totalCents }).toEqual({ shippingCents: 0, totalCents: 180_00 });
  });

  it("nunca desconta mais que os produtos", () => {
    expect(priceOrder([{ priceCents: 10_00, quantity: 1 }], { type: "FIXED", value: 50_00 }).totalCents).toBe(19_90);
  });
});

describe("preço digitado no admin", () => {
  it.each([
    ["89,90", 89_90],
    ["1.299,5", 1299_50],
    ["1299", 1299_00],
  ])("lê %s", (input, cents) => expect(centsFromInput.parse(input)).toBe(cents));

  it.each(["89.9", "-5", "12,345", "abc", ""])("recusa %s", (input) => {
    expect(centsFromInput.safeParse(input).success).toBe(false);
  });
});

it("a cartela fecha todas as linhas com qualquer quantidade de produtos", () => {
  const cells = { big: 4, wide: 2, small: 1, strip: 4 };
  for (let count = 1; count <= 13; count++) {
    const layout = sheetLayout(count);
    expect(layout).toHaveLength(count);
    expect(layout.reduce((sum, size) => sum + cells[size], 0) % 4).toBe(0);
  }
});

it("o retorno do login só aceita caminho da própria loja", () => {
  expect(safeReturnPath("/checkout?a=1")).toBe("/checkout?a=1");
  for (const path of ["//golpe.com", "/.//golpe.com", "/x/..//golpe.com", "/\\golpe.com", "https://golpe.com", "javascript:alert(1)", null]) {
    expect(safeReturnPath(path)).toBe("/conta");
  }
});
