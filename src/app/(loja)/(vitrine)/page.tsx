import Image from "next/image";
import Link from "next/link";
import { ProductSheet } from "@/components/ProductSheet";
import type { Banner } from "@/generated/prisma/client";
import { TONES } from "@/lib/catalog";
import { prisma } from "@/server/db";
import { listProducts } from "@/server/products";

function Hero({ banner }: { banner: Banner }) {
  return (
    <section className={`overflow-clip ${TONES[banner.tone].tile}`}>
      <div className="shell grid items-center gap-6 py-10 lg:grid-cols-[5fr_6fr] lg:py-14">
        <div>
          <h1 className="text-3xl">{banner.title}</h1>
          <p className="mt-5 max-w-[34ch] text-lg">{banner.subtitle}</p>
          <Link href={banner.link} className="btn mt-7">
            Ver os produtos
          </Link>
        </div>
        <Image
          src={banner.image}
          alt=""
          width={660}
          height={420}
          sizes="(min-width: 64rem) 640px, 100vw"
          preload
          className="h-auto w-full -rotate-3"
        />
      </div>
    </section>
  );
}

function BannerStrip({ banner }: { banner: Banner }) {
  return (
    <Link
      href={banner.link}
      className={`grid grid-cols-[1fr_7rem] items-center gap-4 overflow-clip border-r-5 border-dotted border-paper p-5 last:border-r-0 sm:grid-cols-[1fr_12rem] sm:p-7 ${TONES[banner.tone].tile}`}
    >
      <span>
        <strong className="block font-display text-xl font-normal underline-offset-4 lg:text-2xl">{banner.title}</strong>
        <span className="mt-2 block max-w-[36ch]">{banner.subtitle}</span>
      </span>
      <Image src={banner.image} alt="" width={330} height={220} className="h-auto w-full rotate-3" />
    </Link>
  );
}

export default async function HomePage() {
  const [banners, products] = await Promise.all([
    prisma.banner.findMany({ where: { active: true }, orderBy: [{ position: "asc" }, { createdAt: "asc" }], take: 3 }),
    listProducts({}, 8),
  ]);
  const [hero, ...strips] = banners;
  return (
    <>
      {hero ? <Hero banner={hero} /> : <h1 className="sr-only">AltGeekStore</h1>}
      <section className="shell py-12 lg:py-16">
        {products.length > 0 ? (
          <ProductSheet products={products} title={<h2 className="text-xl">Cartela nova</h2>} />
        ) : (
          <p>A loja ainda não tem produtos.</p>
        )}
        <Link href="/catalogo" className="btn btn-quiet mt-6">
          Ver o catálogo inteiro
        </Link>
      </section>
      {strips.length > 0 && <div className="grid lg:grid-cols-[4fr_3fr]">{strips.map((banner) => <BannerStrip key={banner.id} banner={banner} />)}</div>}
    </>
  );
}
