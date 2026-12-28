"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/form-state";
import { saveBanner, saveCoupon, saveProduct } from "@/server/admin";
import { runAction } from "@/server/errors";
import { advanceOrder } from "@/server/orders";
import { requireAdmin } from "@/server/session";

export async function saveProductAction(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  return runAction(form, async () => {
    const savedId = await saveProduct(id, form);
    if (!id) redirect(`/admin/produtos/${savedId}`);
    revalidatePath(`/admin/produtos/${id}`);
    return { success: "Produto salvo." };
  });
}

export async function saveCouponAction(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  return runAction(form, async () => {
    await saveCoupon(id, form);
    redirect("/admin/cupons");
  });
}

export async function saveBannerAction(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  return runAction(form, async () => {
    await saveBanner(id, form);
    redirect("/admin/banners");
  });
}

export async function advanceOrderAction(id: string, to: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  return runAction(form, async () => {
    await advanceOrder(id, to);
    revalidatePath(`/admin/pedidos/${id}`);
    return { success: "Pedido atualizado." };
  });
}
