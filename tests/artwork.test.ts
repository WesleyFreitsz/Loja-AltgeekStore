import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { BANNER_ART, photoOf, PRODUCT_ART, printOf } from "@/lib/artwork";

it("toda imagem que o painel oferece existe, e cada peça tem a foto dela", () => {
  const paths = [...BANNER_ART.map(({ src }) => src), ...PRODUCT_ART.map(({ src }) => photoOf(src))];
  expect(paths.filter((path) => !existsSync(`public${path}`))).toEqual([]);
});

it("peça sem estampa solta não inventa endereço", () => {
  expect(printOf("/products/camiseta-boo.webp")?.src).toBe("/products/art/camiseta-boo.webp");
  expect(printOf("/products/caneca-gato-da-meia-noite.webp")).toBeUndefined();
});
