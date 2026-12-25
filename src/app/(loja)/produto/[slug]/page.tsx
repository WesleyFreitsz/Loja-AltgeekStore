import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { addToCartAction } from "@/actions/cart";
import { toggleFavoriteAction } from "@/actions/favorites";
import { ActionForm, SubmitButton } from "@/components/ActionForm";
import { PriceTag } from "@/components/PriceTag";
import { ProductSheet } from "@/components/ProductSheet";
import { Sticker } from "@/components/Sticker";
import { CATEGORIES } from "@/lib/catalog";
import { findProduct, isFavorite, listRelated } from "@/server/products";
import { getUser } from "@/server/session";

export async function generateMetadata({ params }: PageProps<"/produto/[slug]">): Promise<Metadata> {
  const product = await findProduct((await params).slug);
  return product ? { title: product.name, description: product.description } : {};
}

function stockLabel(stock: number): string {
  if (stock === 0) return "esgotado";
  return stock === 1 ? "última peça" : `${stock} em estoque`;
}

export default async function ProductPage({ params }: PageProps<"/produto/[slug]">) {
  const [product, user] = await Promise.all([findProduct((await params).slug), getUser()]);
  if (!product) notFound();
  const [related, favorite] = await Promise.all([listRelated(product), user ? isFavorite(user.id, product.id) : false]);
  const available = product.variants.filter((variant) => variant.stock > 0);
  const { tile, label } = CATEGORIES[product.category];

  return (
    <div className="shell py-8 lg:py-12">
      <div className="grid gap-8 lg:grid-cols-[7fr_5fr] lg:gap-12">
        <div className={`peels grid aspect-square overflow-clip rounded-md p-6 sm:p-12 lg:aspect-auto lg:min-h-[36rem] ${tile}`}>
          <Sticker src={product.image} alt={`Ilustração: ${product.name}`} tilt={-4} priority />
        </div>
        <div>
          <h1 className="text-2xl">{product.name}</h1>
          <PriceTag cents={product.priceCents} className="mt-5 text-3xl" />
          <p className="mt-6">{product.description}</p>
          <ActionForm action={addToCartAction} className="mt-6 grid gap-5">
            <fieldset>
              <legend className="mb-2 font-bold">Tamanho</legend>
              <div className="flex flex-wrap gap-2">
                {product.variants.map(({ id, size, stock }) => (
                  <label
                    key={id}
                    className="relative grid min-w-24 cursor-pointer rounded-md border-2 border-ink bg-white px-3 py-2 has-checked:bg-ink has-checked:text-white has-disabled:cursor-not-allowed has-disabled:border-dashed has-disabled:text-muted has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-purple"
                  >
                    <input
                      type="radio"
                      name="variantId"
                      value={id}
                      required
                      disabled={stock === 0}
                      defaultChecked={id === available[0]?.id}
                      className="sr-only"
                    />
                    <span className="text-lg leading-tight font-bold">{size}</span>
                    <span className="text-sm">{stockLabel(stock)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <SubmitButton disabled={available.length === 0} pendingLabel="Colocando no carrinho">
              {available.length === 0 ? "Esgotado" : "Colocar no carrinho"}
            </SubmitButton>
          </ActionForm>
          <form action={toggleFavoriteAction.bind(null, product.slug)} className="mt-3 grid">
            <SubmitButton className="btn btn-quiet">
              {favorite ? "Tirar dos favoritos" : "Guardar nos favoritos"}
            </SubmitButton>
          </form>
          {product.details.length > 0 && (
            <ul className="perforated mt-8 list-disc space-y-1 pt-5 pl-5">
              {product.details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-14">
          <ProductSheet products={related} title={<h2 className="text-xl">Mais {label.toLowerCase()}</h2>} />
        </section>
      )}
    </div>
  );
}
