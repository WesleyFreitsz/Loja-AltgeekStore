import Link from "next/link";
import { Sticker } from "@/components/Sticker";

export default function NotFound() {
  return (
    <main className="grid grow place-items-center px-4 py-14">
      <div className="sheet w-full max-w-lg">
        <div className="sheet-head">
          <span aria-hidden="true" className="hang-hole mx-auto" />
        </div>
        <div className="px-4 pt-8 pb-6 text-center">
          <div className="mx-auto size-64">
            <Sticker src="/products/art/camiseta-boo.webp" alt="" tilt={-6} peeled />
          </div>
          <h1 className="title-cut mt-6 text-2xl">Esta página sumiu</h1>
          <p className="mt-4">Alguém descolou o que estava aqui, ou o endereço está errado.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link href="/catalogo" className="btn">
              Ver o catálogo
            </Link>
            <Link href="/" className="btn btn-quiet">
              Ir para o início
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
