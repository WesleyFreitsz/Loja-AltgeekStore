import Link from "next/link";
import type { ReactNode } from "react";
import { CATEGORIES, sheetLayout, type TileSize } from "@/lib/catalog";
import type { ProductCard } from "@/server/products";
import { LinkPending } from "./LinkPending";
import { PriceTag } from "./PriceTag";
import { Sticker } from "./Sticker";

const TILTS = [-5, 4, -3, 6, 3, -6, 5];

const NAME_SIZE: Record<TileSize, string> = {
  big: "text-lg font-bold lg:text-xl",
  wide: "text-base font-bold lg:text-lg",
  strip: "text-lg font-bold lg:text-xl",
  small: "text-sm font-bold lg:text-base",
};

const PRICE_SIZE: Record<TileSize, string> = {
  big: "text-xl lg:text-2xl",
  wide: "text-xl",
  strip: "text-xl lg:text-2xl",
  small: "text-lg lg:text-xl",
};

function ProductTile({ product, size, tilt }: { product: ProductCard; size: TileSize; tilt: number }) {
  const soldOut = product.variants.length === 0;
  return (
    <li className={`tile tile-${size} ${CATEGORIES[product.category].tile}`}>
      <Link href={`/produto/${product.slug}`} className="tile-link peels">
        <Sticker src={product.image} alt="" tilt={tilt} />
        <span className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1.5">
          <span className={`leading-tight ${NAME_SIZE[size]}`}>
            {product.name}
            <LinkPending />
          </span>
          {soldOut ? (
            <strong className="rounded-sm border-2 border-ink px-2 py-1 text-sm">Esgotado</strong>
          ) : (
            <PriceTag cents={product.priceCents} className={PRICE_SIZE[size]} />
          )}
        </span>
      </Link>
    </li>
  );
}

export function ProductSheet({ products, title }: { products: ProductCard[]; title?: ReactNode }) {
  const layout = sheetLayout(products.length);
  return (
    <div className="sheet">
      <div className="flex items-center justify-between gap-4 px-2 pt-1 pb-3">
        <div>{title}</div>
        <span aria-hidden="true" className="h-4 w-16 shrink-0 rounded-[1rem] border-2 border-ink bg-paper" />
      </div>
      <ul className="sheet-grid">
        {products.map((product, index) => (
          <ProductTile key={product.id} product={product} size={layout[index]} tilt={TILTS[index % TILTS.length]} />
        ))}
      </ul>
    </div>
  );
}
