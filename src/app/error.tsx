"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="grid grow place-items-center bg-tee px-4 py-16 text-center">
      <div role="alert">
        <h1 className="text-2xl">Deu erro do nosso lado</h1>
        <p className="mt-3">Seu carrinho continua guardado. Tente carregar de novo.</p>
        <button type="button" onClick={reset} className="btn mt-6">
          Carregar de novo
        </button>
      </div>
    </main>
  );
}
