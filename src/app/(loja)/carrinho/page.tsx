import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { applyCouponAction, removeCouponAction, setQuantityAction } from "@/actions/cart";
import { ActionForm, Field, SubmitButton } from "@/components/ActionForm";
import { Totals } from "@/components/Totals";
import { CATEGORIES } from "@/lib/catalog";
import { formatCents } from "@/lib/money";
import { loadCart, MAX_PER_LINE, readCart } from "@/server/cart";
import { expireStaleOrders } from "@/server/orders";
import { FREE_SHIPPING_FROM_CENTS } from "@/server/pricing";

export const metadata: Metadata = { title: "Carrinho" };

type Line = Awaited<ReturnType<typeof loadCart>>["lines"][number];

const stepButton = "grid size-11 place-items-center rounded-md border-2 border-ink bg-white text-lg font-bold hover:bg-ink hover:text-white disabled:border-line disabled:bg-white disabled:text-line";

function CartRow({ line }: { line: Line }) {
  const { variantId, quantity, stock, size, name, slug, image, category, priceCents } = line;
  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-4 border-b-2 border-ink py-5 sm:grid-cols-[7rem_1fr_auto]">
      <div className={`grid aspect-square place-items-center rounded-md p-1 ${CATEGORIES[category].tile}`}>
        <Image src={image} alt="" width={112} height={112} className="h-auto w-full" />
      </div>
      <div>
        <Link href={`/produto/${slug}`} className="text-lg font-bold hover:text-magenta">
          {name}
        </Link>
        <p className="text-sm">
          Tamanho {size}, {formatCents(priceCents)} cada
        </p>
        {quantity > stock && (
          <p className="mt-1 text-sm font-bold text-error">
            {stock === 0 ? "Esgotou. Tire do carrinho para continuar." : `Só há ${stock} no estoque. Diminua a quantidade.`}
          </p>
        )}
        <form action={setQuantityAction} className="mt-3 flex flex-wrap items-center gap-2">
          <input type="hidden" name="variantId" value={variantId} />
          <SubmitButton name="quantity" value={quantity - 1} aria-label={`Tirar uma unidade de ${name}`} className={stepButton}>
            -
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
            className={stepButton}
          >
            +
          </SubmitButton>
          <SubmitButton name="quantity" value={0} aria-label={`Remover ${name}`} className="link ml-2 min-h-11 text-sm">
            Remover
          </SubmitButton>
        </form>
      </div>
      <p className="col-start-2 font-display text-lg sm:col-start-3">{formatCents(priceCents * quantity)}</p>
    </li>
  );
}

export default async function CartPage() {
  await expireStaleOrders();
  const { lines, removedCount, couponCode, couponProblem, totals, canCheckout } = await loadCart(await readCart());

  if (lines.length === 0) {
    return (
      <div className="shell py-16 text-center">
        <h1 className="text-2xl">Carrinho vazio</h1>
        <p className="mt-3">Escolha uma peça e um tamanho para começar.</p>
        <Link href="/catalogo" className="btn mt-6">
          Ver o catálogo
        </Link>
      </div>
    );
  }

  const missingForFreeShipping = FREE_SHIPPING_FROM_CENTS - totals.subtotalCents;
  return (
    <div className="shell py-10">
      <h1 className="text-2xl">Carrinho</h1>
      {removedCount > 0 && <p className="mt-3 font-bold text-error">Um item do seu carrinho saiu da loja e foi retirado.</p>}
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_24rem]">
        <ul className="border-t-2 border-ink">
          {lines.map((line) => (
            <CartRow key={line.variantId} line={line} />
          ))}
        </ul>
        <aside aria-label="Resumo" className="h-fit rounded-md border-2 border-ink bg-white p-5">
          <Totals {...totals} couponCode={couponCode} />
          {missingForFreeShipping > 0 && (
            <p className="mt-2 text-sm">Faltam {formatCents(missingForFreeShipping)} em produtos para o frete sair grátis.</p>
          )}
          <div className="perforated mt-5 pt-5">
            {couponCode ? (
              <form action={removeCouponAction}>
                {couponProblem ? <p className="font-bold text-error">{couponProblem}</p> : <p>Cupom {couponCode} aplicado.</p>}
                <SubmitButton className="link min-h-11 text-sm">Tirar cupom</SubmitButton>
              </form>
            ) : (
              <ActionForm action={applyCouponAction} className="grid grid-cols-[1fr_auto] items-end gap-2">
                <Field name="code" label="Cupom" required maxLength={20} autoCapitalize="characters" />
                <SubmitButton className="btn btn-quiet">Aplicar</SubmitButton>
              </ActionForm>
            )}
          </div>
          {canCheckout ? (
            <Link href="/checkout" className="btn mt-5 w-full">
              Informar o endereço
            </Link>
          ) : (
            <p className="mt-5 font-bold">Resolva o aviso em vermelho para continuar.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
