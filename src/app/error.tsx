"use client";

import Image from "next/image";
import type { CSSProperties } from "react";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="grid grow place-items-center px-4 py-14">
      <div className="sheet w-full max-w-lg" role="alert">
        <div className="sheet-head">
          <span aria-hidden="true" className="hang-hole mx-auto" />
        </div>
        <div className="px-4 pt-8 pb-6 text-center">
          <div className="misprint mx-auto size-52" style={{ "--art": 'url("/products/art/camiseta-kitsune-da-lua-rosa.webp")' } as CSSProperties}>
            <Image src="/products/art/camiseta-kitsune-da-lua-rosa.webp" alt="" width={208} height={208} />
          </div>
          <h1 className="title-cut mt-7 text-2xl">Deu erro do nosso lado</h1>
          <p className="mt-4">Saiu torto da impressão. Sua sacola continua guardada.</p>
          <button type="button" onClick={reset} className="btn mt-7">
            Carregar de novo
          </button>
        </div>
      </div>
    </main>
  );
}
