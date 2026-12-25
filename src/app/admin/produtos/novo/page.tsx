import type { Metadata } from "next";
import { ProductForm } from "@/components/ProductForm";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Novo produto" };

export default async function NewProductPage() {
  await requireAdmin();
  return (
    <>
      <h1 className="text-xl">Novo produto</h1>
      <ProductForm />
    </>
  );
}
