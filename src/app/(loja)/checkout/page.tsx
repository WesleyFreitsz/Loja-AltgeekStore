import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { checkoutAction } from "@/actions/orders";
import { ActionForm, Field, SubmitButton } from "@/components/ActionForm";
import { Totals } from "@/components/Totals";
import { loadCart, readCart } from "@/server/cart";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Endereço e pagamento" };

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const { lines, totals, couponCode, canCheckout } = await loadCart(await readCart());
  if (!canCheckout) redirect("/carrinho");

  return (
    <div className="shell py-10">
      <h1 className="text-2xl">Para onde vai?</h1>
      <p className="mt-3 max-w-[60ch]">
        Invente um endereço. Esta loja é uma demonstração, nada será enviado e nenhum documento é pedido.
      </p>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem]">
        <ActionForm action={checkoutAction} className="grid h-fit gap-4 sm:grid-cols-6">
          <input type="hidden" name="checkoutKey" value={randomUUID()} />
          <Field name="recipient" label="Quem recebe" defaultValue={user.name} required maxLength={80} autoComplete="off" className="sm:col-span-4" />
          <Field name="postalCode" label="CEP" required placeholder="86010-000" inputMode="numeric" maxLength={9} autoComplete="off" className="sm:col-span-2" />
          <Field name="street" label="Rua" required maxLength={120} autoComplete="off" className="sm:col-span-4" />
          <Field name="streetNumber" label="Número" required maxLength={10} autoComplete="off" className="sm:col-span-2" />
          <Field name="complement" label="Complemento (se tiver)" maxLength={60} autoComplete="off" className="sm:col-span-3" />
          <Field name="district" label="Bairro" required maxLength={60} autoComplete="off" className="sm:col-span-3" />
          <Field name="city" label="Cidade" required maxLength={60} autoComplete="off" className="sm:col-span-4" />
          <Field name="state" label="Estado (sigla)" required maxLength={2} placeholder="PR" autoComplete="off" className="sm:col-span-2" />
          <div className="sm:col-span-6">
            <SubmitButton pendingLabel="Reservando o estoque" className="btn w-full sm:w-auto">
              Fazer pedido e gerar o Pix
            </SubmitButton>
          </div>
        </ActionForm>
        <aside aria-label="Resumo do pedido" className="h-fit rounded-md border-2 border-ink bg-white p-5">
          <ul className="mb-4 grid gap-2 border-b-2 border-ink pb-4">
            {lines.map(({ variantId, quantity, name, size }) => (
              <li key={variantId}>
                {quantity} x {name}, {size}
              </li>
            ))}
          </ul>
          <Totals {...totals} couponCode={couponCode} />
        </aside>
      </div>
    </div>
  );
}
