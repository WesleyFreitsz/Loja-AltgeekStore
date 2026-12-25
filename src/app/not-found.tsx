import Link from "next/link";
import { Sticker } from "@/components/Sticker";

export default function NotFound() {
  return (
    <main className="grid grow place-items-center overflow-clip bg-hoodie px-4 py-12 text-center">
      <div>
        <div className="mx-auto size-64">
          <Sticker src="/products/camiseta-fantasma.svg" alt="" tilt={-6} />
        </div>
        <h1 className="mt-6 text-2xl">Esta página sumiu</h1>
        <p className="mt-3">O endereço está errado ou o que estava aqui saiu da loja.</p>
        <Link href="/catalogo" className="btn mt-6">
          Ver o catálogo
        </Link>
      </div>
    </main>
  );
}
