import { formatCents } from "@/lib/money";

export function PriceTag({ cents, className = "text-lg" }: { cents: number; className?: string }) {
  const [reais, fraction] = formatCents(cents).replace("R$ ", "").split(",");
  return (
    <span className={`price-tag ${className}`}>
      <span className="sr-only">{formatCents(cents)}</span>
      <span aria-hidden="true">
        <small>R$ </small>
        {reais}
        <sup>,{fraction}</sup>
      </span>
    </span>
  );
}
