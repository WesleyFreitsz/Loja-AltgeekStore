import { formatCents } from "@/lib/money";

interface TotalsProps {
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  couponCode?: string | null;
}

export function Totals({ subtotalCents, discountCents, shippingCents, totalCents, couponCode }: TotalsProps) {
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 tabular-nums">
      <dt>Produtos</dt>
      <dd className="text-right">{formatCents(subtotalCents)}</dd>
      {discountCents > 0 && (
        <>
          <dt>Cupom {couponCode}</dt>
          <dd className="text-right text-green">-{formatCents(discountCents)}</dd>
        </>
      )}
      <dt>Frete</dt>
      <dd className="text-right">{shippingCents === 0 ? "Grátis" : formatCents(shippingCents)}</dd>
      <dt className="mt-2 border-t-2 border-ink pt-2 text-lg font-bold">Total</dt>
      <dd className="mt-2 border-t-2 border-ink pt-2 text-right font-display text-lg">{formatCents(totalCents)}</dd>
    </dl>
  );
}
