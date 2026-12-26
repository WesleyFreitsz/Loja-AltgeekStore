import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AdminTable } from "@/components/AdminTable";
import { bySize, CATEGORIES } from "@/lib/catalog";
import { formatCents } from "@/lib/money";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Produtos" };

export default async function AdminProductsPage() {
  await requireAdmin();
  const products = await prisma.product.findMany({ orderBy: { name: "asc" }, include: { variants: true } });
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl">Produtos</h1>
        <Link href="/admin/produtos/novo" className="btn">
          Novo produto
        </Link>
      </div>
      <AdminTable label="Produtos" columns={["Foto", "Nome", "Categoria", "Estoque por tamanho", "Na loja", "Preço"]} empty="Nenhum produto.">
        {products.map((product) => (
          <tr key={product.id}>
            <td>
              <Image src={product.image} alt="" width={40} height={40} />
            </td>
            <td>
              <Link href={`/admin/produtos/${product.id}`} className="btn btn-quiet btn-row">
                {product.name}
              </Link>
            </td>
            <td>{CATEGORIES[product.category].label}</td>
            <td>
              <span className="flex flex-wrap gap-x-3">
                {product.variants.sort(bySize).map(({ id, size, stock }) => (
                  <span key={id} className={stock === 0 ? "font-bold text-error" : undefined}>
                    {size}: {stock}
                  </span>
                ))}
              </span>
            </td>
            <td>{product.active ? "Sim" : "Não"}</td>
            <td className="number">{formatCents(product.priceCents)}</td>
          </tr>
        ))}
      </AdminTable>
    </>
  );
}
