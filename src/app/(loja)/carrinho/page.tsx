import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { applyCouponAction, removeCouponAction, setQuantityAction } from "@/actions/cart";
import { ActionForm, Field, SubmitButton } from "@/components/ActionForm";
import { OpenBag } from "@/components/OpenBag";
import { Totals } from "@/components/Totals";
import { printOf } from "@/lib/artwork";
import { formatCents } from "@/lib/money";
import { loadCart, MAX_PER_LINE, readCart } from "@/server/cart";
import { expireStaleOrders } from "@/server/orders";
import { FREE_SHIPPING_FROM_CENTS } from "@/server/pricing";

export const metadata: Metadata = { title: "Sacola" };

type Line = Awaited<ReturnType<typeof loadCart>>["lines"][number];

function BagRow({ line }: { line: Line }) {
  const { variantId, quantity, stock, size, name, slug, image, priceCents } = line;
  return (
    <li className="perforated grid grid-cols-[4rem_1fr] gap-x-4 gap-y-3 py-5 first:border-t-0 sm:grid-cols-[5.5rem_1fr_auto]">
      <Image src={image} alt="" width={88} height={88} className="die-cut h-auto w-full" />
      <div>
        <Link href={`/produto/${slug}`} className="inline-flex min-h-11 items-center text-lg leading-tight font-bold hover:text-magenta">
          {name}
        </Link>
        <p className="text-sm text-muted">
          Tamanho {size}, {formatCents(priceCents)} cada
        </p>
        {quantity > stock && (
          <p className="mt-2 text-sm font-bold text-error">
            {stock === 0 ? "Esgotou. Tire da sacola para continuar." : `Só há ${stock} no estoque. Diminua a quantidade.`}
          </p>
        )}
      </div>
      <p className="col-start-2 font-display text-xl sm:col-start-3 sm:pt-2 sm:text-right">{formatCents(priceCents * quantity)}</p>
      <form action={setQuantityAction} className="col-span-full flex flex-wrap items-center gap-3 sm:col-start-2">
        <input type="hidden" name="variantId" value={variantId} />
        <SubmitButton name="quantity" value={quantity - 1} aria-label={`Tirar uma unidade de ${name}`} className="btn btn-quiet btn-step">
          −
        </SubmitButton>
        <span className="min-w-8 text-center text-lg font-bold tabular-nums">
          <span className="sr-only">Quantidade: </span>
          {quantity}
        </span>
        <SubmitButton
          name="quantity"
          value={quantity + 1}
          aria-label={`Colocar mais uma unidade de ${name}`}
          disabled={quantity >= Math.min(stock, MAX_PER_LINE)}
          className="btn btn-quiet btn-step"
        >
          +
        </SubmitButton>
        <SubmitButton name="quantity" value={0} aria-label={`Remover ${name}`} className="btn btn-quiet btn-small ml-auto sm:ml-2">
          Remover
        </SubmitButton>
      </form>
    </li>
  );
}

export default async function CartPage() {
  await expireStaleOrders();
  const { lines, removedCount, couponCode, couponProblem, totals, canCheckout } = await loadCart(await readCart());

  if (lines.length === 0) {
    return (
      <div className="mx-auto w-[min(100%-2rem,30rem)] pt-10">
        <OpenBag images={[]}>
          <div className="card px-6 py-10 text-center">
            <Image src="/products/art/camiseta-spooky-vibes.webp" alt="" width={144} height={144} className="die-cut mx-auto mb-6 -rotate-6" />
            <h1 className="title-cut text-2xl">Sacola vazia</h1>
            <p className="mt-4">
              {removedCount > 0 ? "O que estava aqui saiu da loja. Escolha outra peça." : "Escolha uma peça e um tamanho para começar."}
            </p>
            <Link href="/catalogo" className="btn mt-7">
              Ver o catálogo
            </Link>
          </div>
        </OpenBag>
      </div>
    );
  }

  const missingForFreeShipping = FREE_SHIPPING_FROM_CENTS - totals.subtotalCents;
  const contents = lines.flatMap(({ image, quantity }) => Array<string>(quantity).fill(printOf(image)?.src ?? image));
  return (
    <div className="shell pt-9">
      <h1 className="title-cut text-2xl">Sacola</h1>
      {removedCount > 0 && (
        <p className="mt-4 font-bold text-error">
          {removedCount === 1 ? "Um item da sua sacola saiu da loja e foi retirado." : `${removedCount} itens da sua sacola saíram da loja e foram retirados.`}
        </p>
      )}
      <div className="mt-4 grid items-start gap-10 lg:grid-cols-[1fr_23rem] lg:gap-14">
        <OpenBag images={contents}>
          <ul className="card px-4 sm:px-6">
            {lines.map((line) => (
              <BagRow key={line.variantId} line={line} />
            ))}
          </ul>
        </OpenBag>
        <aside aria-label="Resumo" className="card tag lg:sticky lg:top-24 lg:mt-16">
          <Totals {...totals} couponCode={couponCode} />
          {missingForFreeShipping > 0 && (
            <p className="mt-3 text-sm text-muted">Faltam {formatCents(missingForFreeShipping)} em produtos para o frete desta demonstração sair grátis.</p>
          )}
          <div className="perforated mt-5 pt-5">
            {couponCode ? (
              <form action={removeCouponAction} className="flex flex-wrap items-center justify-between gap-3">
                {couponProblem ? (
                  <p className="font-bold text-error">{couponProblem}</p>
                ) : (
                  <p>
                    Cupom <strong className="vinyl [--face:var(--color-tee)]">{couponCode}</strong>
                  </p>
                )}
                <SubmitButton className="btn btn-quiet btn-small">Tirar cupom</SubmitButton>
              </form>
            ) : (
              <ActionForm action={applyCouponAction} className="grid grid-cols-[1fr_auto] items-end gap-3">
                <Field name="code" label="Cupom da demonstração" required maxLength={20} autoCapitalize="characters" />
                <SubmitButton className="btn btn-quiet">Aplicar</SubmitButton>
              </ActionForm>
            )}
          </div>
          {canCheckout ? (
            <Link href="/checkout" className="btn mt-7 min-h-14 w-full text-lg">
              Informar o endereço
            </Link>
          ) : (
            <p className="mt-6 font-bold">Resolva o aviso em vermelho para continuar.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
