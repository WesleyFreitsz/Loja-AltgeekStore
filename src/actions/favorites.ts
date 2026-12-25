"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/server/session";
import { findProduct, toggleFavorite } from "@/server/products";
import { notFound } from "next/navigation";

export async function toggleFavoriteAction(slug: string): Promise<void> {
  const path = `/produto/${encodeURIComponent(slug)}`;
  const user = await requireUser(path);
  const product = await findProduct(slug);
  if (!product) notFound();
  await toggleFavorite(user.id, product.id);
  revalidatePath(path);
}
