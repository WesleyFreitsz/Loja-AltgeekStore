import type { Metadata } from "next";
import Image from "next/image";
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
    <div className="shell pt-9">
      <h1 className="title-cut text-2xl">Para onde vai?</h1>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_23rem] lg:gap-14">
        <div className="airmail">
          <div className="airmail-paper sm:p-8">
            <div className="flex items-start justify-between gap-6">
              <p className="max-w-[46ch]">
                Invente um endereço. Esta loja é uma demonstração, nada será enviado e nenhum documento é pedido.
              </p>
              <Image
                src="/products/art/moletom-arcada-da-neblina.webp"
                alt=""
                width={128}
                height={128}
                className="die-cut hidden shrink-0 rotate-6 sm:block"
              />
            </div>
            <ActionForm action={checkoutAction} className="perforated mt-6 grid gap-4 pt-6 sm:grid-cols-6">
              <input type="hidden" name="checkoutKey" value={randomUUID()} />
              <Field name="recipient" label="Quem recebe" defaultValue={user.name} required maxLength={80} autoComplete="off" className="sm:col-span-4" />
              <Field name="postalCode" label="CEP" required placeholder="86010-000" inputMode="numeric" maxLength={9} autoComplete="off" className="sm:col-span-2" />
              <Field name="street" label="Rua" required maxLength={120} autoComplete="off" className="sm:col-span-4" />
              <Field name="streetNumber" label="Número" required maxLength={10} autoComplete="off" className="sm:col-span-2" />
              <Field name="complement" label="Complemento (se tiver)" maxLength={60} autoComplete="off" className="sm:col-span-3" />
              <Field name="district" label="Bairro" required maxLength={60} autoComplete="off" className="sm:col-span-3" />
              <Field name="city" label="Cidade" required maxLength={60} autoComplete="off" className="sm:col-span-4" />
              <Field name="state" label="Estado (sigla)" required maxLength={2} placeholder="PR" autoComplete="off" className="sm:col-span-2" />
              <div className="mt-2 sm:col-span-6">
                <SubmitButton pendingLabel="Reservando o estoque" className="btn min-h-14 w-full text-lg sm:w-auto">
                  Fazer pedido e gerar o Pix
                </SubmitButton>
              </div>
            </ActionForm>
          </div>
        </div>
        <aside aria-label="Resumo do pedido" className="card tag">
          <ul className="mb-5 grid gap-3">
            {lines.map(({ variantId, quantity, name, size, image }) => (
              <li key={variantId} className="grid grid-cols-[2.75rem_1fr] items-center gap-3">
                <Image src={image} alt="" width={44} height={44} />
                <span>
                  <strong className="block leading-tight">{name}</strong>
                  <span className="text-sm text-muted">
                    {quantity} x tamanho {size}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <div className="perforated pt-5">
            <Totals {...totals} couponCode={couponCode} />
          </div>
        </aside>
      </div>
    </div>
  );
}
