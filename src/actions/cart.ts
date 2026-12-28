"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/lib/form-state";
import { addLine, applyCoupon, MAX_PER_LINE, removeCoupon, setQuantity } from "@/server/cart";
import { AppError, runAction } from "@/server/errors";

const quantitySchema = z.object({
  variantId: z.string().min(1),
  quantity: z.coerce.number().int().min(0).max(MAX_PER_LINE),
});

export async function addToCartAction(_: FormState, form: FormData): Promise<FormState> {
  return runAction(form, async () => {
    const variantId = form.get("variantId");
    if (typeof variantId !== "string") throw new AppError("Escolha um tamanho.");
    await addLine(variantId);
    redirect("/carrinho");
  });
}

export async function setQuantityAction(form: FormData): Promise<void> {
  const { variantId, quantity } = quantitySchema.parse(Object.fromEntries(form));
  await setQuantity(variantId, quantity);
}

export async function applyCouponAction(_: FormState, form: FormData): Promise<FormState> {
  return runAction(form, async () => ({ success: `Cupom ${await applyCoupon(form.get("code"))} aplicado.` }));
}

export async function removeCouponAction(): Promise<void> {
  await removeCoupon();
}
