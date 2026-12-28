"use server";

import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/form-state";
import { clearCart, loadCart, readCart } from "@/server/cart";
import { runAction } from "@/server/errors";
import { checkoutSchema, ensureCharge, findOrderForUser, placeOrder } from "@/server/orders";
import { requireUser } from "@/server/session";

export async function checkoutAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser("/checkout");
  return runAction(form, async () => {
    const address = checkoutSchema.parse(Object.fromEntries(form));
    const { lines, couponCode } = await loadCart(await readCart());
    const order = await placeOrder(user.id, { ...address, lines, couponCode });
    await clearCart();
    redirect(`/pedido/${order.id}`);
  });
}

export async function retryChargeAction(orderId: string, _: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser(`/pedido/${orderId}`);
  return runAction(form, async () => {
    const order = await findOrderForUser(orderId, user.id);
    if (!order) notFound();
    await ensureCharge(order);
    revalidatePath(`/pedido/${orderId}`);
  });
}
