import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProductSheet } from "@/components/ProductSheet";
import { CATEGORIES, CATEGORY_KEYS, SIZES } from "@/lib/catalog";
import { centsToInput } from "@/lib/money";
import { filterSchema, listProducts, SORTS, type Filters } from "@/server/products";

export const metadata: Metadata = { title: "Catálogo" };

function FilterForm({ filters }: { filters: Filters }) {
  return (
    <form action="/catalogo" className="card mt-7 grid grid-cols-2 items-end gap-x-3 gap-y-4 p-4 md:grid-cols-3 lg:grid-cols-[1.3fr_1fr_1.2fr_0.8fr_1fr_auto]">
      <label className="col-span-2 text-sm font-bold md:col-span-1">
        Buscar
        <input name="busca" type="search" maxLength={60} defaultValue={filters.busca} className="input mt-1" />
      </label>
      <label className="text-sm font-bold">
        Categoria
        <select name="categoria" defaultValue={filters.categoria && CATEGORIES[filters.categoria].slug} className="input mt-1">
          <option value="">Todas</option>
          {CATEGORY_KEYS.map((key) => (
            <option key={key} value={CATEGORIES[key].slug}>
              {CATEGORIES[key].label}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm font-bold">
        Tem no tamanho
        <select name="tamanho" defaultValue={filters.tamanho} className="input mt-1">
          <option value="">Qualquer</option>
          {SIZES.map((size) => (
            <option key={size}>{size}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-bold">
        Até (R$)
        <input name="ate" inputMode="decimal" placeholder="100,00" defaultValue={filters.ate && centsToInput(filters.ate)} className="input mt-1" />
      </label>
      <label className="text-sm font-bold">
        Ordem
        <select name="ordem" defaultValue={filters.ordem} className="input mt-1">
          {Object.entries(SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="btn btn-purple col-span-2 mb-1 md:col-span-1">
        Filtrar
      </button>
    </form>
  );
}

export default async function CatalogPage({ searchParams }: PageProps<"/catalogo">) {
  const filters = filterSchema.parse(await searchParams);
  const products = await listProducts(filters);
  const title = filters.categoria ? CATEGORIES[filters.categoria].label : "Catálogo";
  return (
    <div className="shell pt-9">
      <h1 className="title-cut text-2xl">{title}</h1>
      <FilterForm key={JSON.stringify(filters)} filters={filters} />
      <div className="mt-9">
        {products.length > 0 ? (
          <ProductSheet
            products={products}
            title={<p className="text-lg font-bold">{products.length === 1 ? "1 produto" : `${products.length} produtos`}</p>}
          />
        ) : (
          <div className="sheet pt-3">
            <div className="press-mark px-6 py-16 text-center">
              <Image src="/products/art/camiseta-gato-da-meia-noite.webp" alt="" width={144} height={144} className="die-cut mx-auto mb-6 rotate-6" />
              <h2 className="text-xl">Nada com esse filtro</h2>
              <p className="mt-3">Tente outra palavra, outro tamanho ou um preço maior.</p>
              <Link href="/catalogo" className="btn mt-7">
                Limpar filtros
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
