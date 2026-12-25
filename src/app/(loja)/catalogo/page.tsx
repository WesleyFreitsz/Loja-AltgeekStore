import type { Metadata } from "next";
import Link from "next/link";
import { ProductSheet } from "@/components/ProductSheet";
import { CATEGORIES, CATEGORY_KEYS, SIZES } from "@/lib/catalog";
import { centsToInput } from "@/lib/money";
import { filterSchema, listProducts, SORTS, type Filters } from "@/server/products";

export const metadata: Metadata = { title: "Catálogo" };

function FilterForm({ filters }: { filters: Filters }) {
  return (
    <form action="/catalogo" className="mt-6 grid grid-cols-2 items-end gap-3 md:grid-cols-3 lg:grid-cols-6">
      <label className="text-sm font-bold">
        Buscar
        <input name="busca" type="search" maxLength={60} defaultValue={filters.busca} className="input mt-1 font-normal" />
      </label>
      <label className="text-sm font-bold">
        Categoria
        <select name="categoria" defaultValue={filters.categoria && CATEGORIES[filters.categoria].slug} className="input mt-1 font-normal">
          <option value="">Todas</option>
          {CATEGORY_KEYS.map((key) => (
            <option key={key} value={CATEGORIES[key].slug}>
              {CATEGORIES[key].label}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm font-bold">
        Tamanho com estoque
        <select name="tamanho" defaultValue={filters.tamanho} className="input mt-1 font-normal">
          <option value="">Qualquer</option>
          {SIZES.map((size) => (
            <option key={size}>{size}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-bold">
        Até (R$)
        <input
          name="ate"
          inputMode="decimal"
          placeholder="100,00"
          defaultValue={filters.ate && centsToInput(filters.ate)}
          className="input mt-1 font-normal placeholder:text-muted"
        />
      </label>
      <label className="text-sm font-bold">
        Ordem
        <select name="ordem" defaultValue={filters.ordem} className="input mt-1 font-normal">
          {Object.entries(SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="btn btn-quiet">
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
    <div className="shell py-10">
      <h1 className="text-2xl">{title}</h1>
      <FilterForm key={JSON.stringify(filters)} filters={filters} />
      <div className="mt-8">
        {products.length > 0 ? (
          <ProductSheet
            products={products}
            title={<p className="text-sm font-bold">{products.length === 1 ? "1 produto" : `${products.length} produtos`}</p>}
          />
        ) : (
          <div className="rounded-md border-2 border-dashed border-ink bg-white px-6 py-14 text-center">
            <h2 className="text-xl">Nada com esse filtro</h2>
            <p className="mt-2">Tente outra palavra, outro tamanho ou um preço maior.</p>
            <Link href="/catalogo" className="btn mt-6">
              Limpar filtros
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
