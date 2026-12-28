import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { HeroPile } from "@/components/HeroPile";
import { ProductSheet } from "@/components/ProductSheet";
import type { Banner } from "@/generated/prisma/client";
import { printOf } from "@/lib/artwork";
import { TONES } from "@/lib/catalog";
import { prisma } from "@/server/db";
import { listProducts } from "@/server/products";

function BannerCoupon({ banner }: { banner: Banner }) {
  return (
    <section className="coupon" style={{ "--tone": TONES[banner.tone].paper } as CSSProperties}>
      <div>
        <h2 className="text-xl">{banner.title}</h2>
        <p className="mt-2 max-w-[34ch]">{banner.subtitle}</p>
        <Link href={banner.link} className="btn btn-quiet btn-small mt-5">
          Ver os produtos
          <span className="sr-only">: {banner.title}</span>
        </Link>
      </div>
      <div className="coupon-stub">
        <Image src={banner.image} alt="" width={330} height={330} className="die-cut h-auto w-full rotate-3" />
      </div>
    </section>
  );
}

export default async function HomePage() {
  const [banners, products] = await Promise.all([
    prisma.banner.findMany({ where: { active: true }, orderBy: [{ position: "asc" }, { createdAt: "asc" }], take: 3 }),
    listProducts({}, 8),
  ]);
  const [hero, ...coupons] = banners;
  const pieces = [...new Set(products.map(({ image }) => image))];
  const prints = pieces.flatMap((image) => printOf(image)?.src ?? []);
  const pile = [...pieces.slice(0, 3), ...prints].filter((image) => image !== hero?.image);
  return (
    <>
      {hero ? (
        <HeroPile art={hero.image} images={pile} tone={TONES[hero.tone].paper}>
          <h1 className="title-cut text-3xl lg:text-[min(5.6vw,4.75rem)]">{hero.title}</h1>
          <p className="mt-6 max-w-[34ch] text-lg">{hero.subtitle}</p>
          <Link href={hero.link} className="btn mt-7">
            Ver os produtos
          </Link>
        </HeroPile>
      ) : (
        <h1 className="sr-only">AltGeekStore</h1>
      )}
      <section className="shell pt-12 lg:pt-16">
        {products.length > 0 ? (
          <ProductSheet products={products} title={<h2 className="text-xl">Cartela nova</h2>} />
        ) : (
          <div className="sheet pt-3">
            <p className="press-mark px-6 py-16 text-center text-lg font-bold">A loja ainda não tem produtos.</p>
          </div>
        )}
        <Link href="/catalogo" className="btn btn-purple mt-10">
          Ver o catálogo inteiro
        </Link>
      </section>
      {coupons.length > 0 && (
        <div className="shell mt-16 grid gap-8 lg:grid-cols-[4fr_3fr]">
          {coupons.map((banner) => (
            <BannerCoupon key={banner.id} banner={banner} />
          ))}
        </div>
      )}
    </>
  );
}
