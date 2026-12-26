import Link from "next/link";
import type { ReactNode } from "react";
import { printOf } from "@/lib/artwork";
import { sheetLayout, type TileSize } from "@/lib/catalog";
import { readCart } from "@/server/cart";
import type { ProductCard } from "@/server/products";
import { LinkPending } from "./LinkPending";
import { PriceTag } from "./PriceTag";
import { Sticker } from "./Sticker";

const TILTS = [-5, 4, -3, 6, 3, -6, 5];

interface ProductTileProps {
  product: ProductCard;
  size: TileSize;
  tilt: number;
  inBag: boolean;
}

function ProductTile({ product, size, tilt, inBag }: ProductTileProps) {
  const soldOut = product.variants.length === 0;
  const holographic = size === "big" || size === "strip";
  return (
    <li className={`tile tile-${size}`}>
      <Link href={`/produto/${product.slug}`} className="tile-link peels">
        <span className="relative block min-h-0">
          <Sticker src={product.image} alt="" tilt={tilt} holographic={holographic} peeled={soldOut || inBag} print={printOf(product.image)?.src} />
          {(soldOut || inBag) && (
            <span className="mark-note">
              <strong className={`vinyl ${soldOut ? "" : "[--face:var(--color-hoodie)]"}`}>{soldOut ? "Esgotado" : "Já na sacola"}</strong>
            </span>
          )}
        </span>
        <span className="tile-label">
          <span className="tile-name">
            {product.name}
            <LinkPending />
          </span>
          <PriceTag cents={product.priceCents} />
        </span>
      </Link>
    </li>
  );
}

export async function ProductSheet({ products, title }: { products: ProductCard[]; title?: ReactNode }) {
  const layout = sheetLayout(products.length);
  const { lines } = await readCart();
  const bagged = new Set(lines.map((line) => line.variantId));
  return (
    <div className="sheet">
      <div className="sheet-head">
        <div>{title}</div>
        <span aria-hidden="true" className="hang-hole" />
      </div>
      <ul className="sheet-grid">
        {products.map((product, index) => (
          <ProductTile
            key={product.id}
            product={product}
            size={layout[index]}
            tilt={TILTS[index % TILTS.length]}
            inBag={product.variants.some(({ id }) => bagged.has(id))}
          />
        ))}
      </ul>
      <div aria-hidden="true" className="ink-bar" />
    </div>
  );
}
