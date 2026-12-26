import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/ProductForm";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Editar produto" };

export default async function EditProductPage({ params }: PageProps<"/admin/produtos/[id]">) {
  await requireAdmin();
  const product = await prisma.product.findUnique({ where: { id: (await params).id }, include: { variants: true } });
  if (!product) notFound();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl">{product.name}</h1>
        {product.active && (
          <Link href={`/produto/${product.slug}`} className="btn btn-quiet btn-small">
            Ver na loja
          </Link>
        )}
      </div>
      <ProductForm product={product} />
    </>
  );
}
