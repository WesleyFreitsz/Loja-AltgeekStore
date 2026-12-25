import { z } from "zod";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatCents(cents: number): string {
  return brl.format(cents / 100).replace(/\s/g, " ");
}

export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}

export const centsFromInput = z
  .string()
  .trim()
  .regex(/^\d{1,3}(\.?\d{3})*(,\d{1,2})?$/, "Use o formato 89,90")
  .transform((value) => {
    const [reais, cents = ""] = value.replaceAll(".", "").split(",");
    return Number(reais) * 100 + Number(cents.padEnd(2, "0"));
  })
  .pipe(z.number().int().max(10_000_00, "O máximo é R$ 10.000,00"));
