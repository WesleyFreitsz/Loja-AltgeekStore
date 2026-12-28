import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { toggleFavoriteAction } from "@/actions/favorites";
import { SubmitButton } from "@/components/ActionForm";
import { BagForm } from "@/components/BagForm";
import { OfficialStoreLink } from "@/components/OfficialStoreLink";
import { PriceTag } from "@/components/PriceTag";
import { ProductSheet } from "@/components/ProductSheet";
import { Sticker } from "@/components/Sticker";
import { photoOf, printOf } from "@/lib/artwork";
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
  const { face, label, singular } = CATEGORIES[product.category];
  const print = printOf(product.image);

  return (
    <div className="shell pt-7 lg:pt-10">
      <div className="grid gap-10 lg:grid-cols-[7fr_5fr] lg:grid-rows-[auto_1fr] lg:gap-x-14">
        <div className="sheet" data-product-sticker="">
          <div className="sheet-head">
            <span className="vinyl" style={{ "--face": face } as CSSProperties}>
              {singular}
            </span>
            <span aria-hidden="true" className="hang-hole" />
          </div>
          <div className="peels grid aspect-square p-5 sm:p-10 lg:aspect-auto lg:h-[min(36rem,calc(100dvh-15rem))]" data-tilts="">
            <Sticker src={product.image} alt={product.name} tilt={-4} priority holographic />
          </div>
          <div aria-hidden="true" className="ink-bar" />
        </div>
        <div className="lg:row-span-2">
          <h1 className="title-cut text-2xl lg:text-[min(4.2vw,3.5rem)]">{product.name}</h1>
          <PriceTag cents={product.priceCents} className="mt-6 text-[2.75rem]" />
          <p className="mt-7 max-w-[52ch]">{product.description}</p>
          <BagForm className="mt-7 grid gap-7">
            <fieldset>
              <legend className="mb-3 font-bold">Tamanho, com estoque de demonstração</legend>
              <div className="flex flex-wrap gap-3.5">
                {product.variants.map(({ id, size, stock }) => (
                  <label key={id} className="chip">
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
            <SubmitButton disabled={available.length === 0} pendingLabel="Colocando na sacola" className="btn min-h-14 text-lg">
              {available.length === 0 ? "Esgotado" : "Colocar na sacola"}
            </SubmitButton>
          </BagForm>
          <form action={toggleFavoriteAction.bind(null, product.slug)} className="mt-5 grid">
            <SubmitButton className="btn btn-quiet">{favorite ? "Tirar dos favoritos" : "Guardar nos favoritos"}</SubmitButton>
          </form>
          {product.storeUrl && (
            <section className="card tag mt-9 grid gap-4">
              <h2 className="text-xl">Quer a peça de verdade?</h2>
              <p>A sacola daqui é de demonstração. Esta peça existe e está à venda na Uma Penca, a loja oficial.</p>
              <OfficialStoreLink href={product.storeUrl} className="btn btn-purple min-h-14 text-lg">
                Comprar na loja oficial
              </OfficialStoreLink>
            </section>
          )}
          {product.details.length > 0 && (
            <ul className="perforated mt-9 list-disc space-y-1 pt-6 pl-5">
              {product.details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="grid grid-cols-2 place-items-center content-start gap-6 sm:gap-10">
          <figure className="snapshot only:col-span-2">
            <Image src={photoOf(product.image)} alt={`Foto: ${product.name}`} width={400} height={500} className="h-auto w-full" />
            <figcaption>Foto da loja oficial</figcaption>
          </figure>
          {print && (
            <figure className="w-full max-w-72">
              <Image src={print.src} alt="" width={384} height={384} className="die-cut h-auto w-full rotate-6" />
              <figcaption className="mt-5 text-center text-sm font-bold">{print.label}</figcaption>
            </figure>
          )}
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-16">
          <ProductSheet products={related} title={<h2 className="text-xl">Mais {label.toLowerCase()}</h2>} />
        </section>
      )}
    </div>
  );
}
