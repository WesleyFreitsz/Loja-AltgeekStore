import type { Metadata } from "next";
import Link from "next/link";
import { saveCouponAction } from "@/actions/admin";
import { ActionForm, Checkbox, Field, Select, SubmitButton } from "@/components/ActionForm";
import { AdminTable } from "@/components/AdminTable";
import type { Coupon } from "@/generated/prisma/client";
import { centsToInput, formatCents } from "@/lib/money";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Cupons" };

const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" });

function CouponForm({ coupon }: { coupon?: Coupon }) {
  const value = coupon && (coupon.type === "PERCENT" ? coupon.value : centsToInput(coupon.value));
  return (
    <ActionForm key={coupon?.id ?? "novo"} action={saveCouponAction.bind(null, coupon?.id ?? null)} className="card mt-4 grid gap-4 p-5">
      <Field name="code" label="Código" defaultValue={coupon?.code} required maxLength={20} />
      <Select name="type" label="Tipo de desconto" defaultValue={coupon?.type}>
        <option value="PERCENT">Porcentagem</option>
        <option value="FIXED">Valor em reais</option>
      </Select>
      <Field name="value" label="Desconto (10 para 10%, ou 20,00 para R$ 20)" defaultValue={value} required inputMode="decimal" />
      <Field
        name="minSubtotal"
        label="Compra mínima em produtos (R$)"
        defaultValue={centsToInput(coupon?.minSubtotalCents ?? 0)}
        required
        inputMode="decimal"
      />
      <Field name="expiresAt" label="Vale até (em branco, não vence)" type="date" defaultValue={coupon?.expiresAt ? day.format(coupon.expiresAt) : ""} />
      <Checkbox name="active" label="Ativo" defaultChecked={coupon?.active ?? true} />
      <SubmitButton pendingLabel="Salvando">{coupon ? "Salvar cupom" : "Criar cupom"}</SubmitButton>
    </ActionForm>
  );
}

export default async function AdminCouponsPage({ searchParams }: PageProps<"/admin/cupons">) {
  await requireAdmin();
  const { id } = await searchParams;
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  const editing = coupons.find((coupon) => coupon.id === id);
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
      <section>
        <h1 className="text-xl">Cupons</h1>
        <AdminTable label="Cupons" columns={["Código", "Desconto", "Compra mínima", "Vale até", "Ativo"]} empty="Nenhum cupom.">
          {coupons.map((coupon) => (
            <tr key={coupon.id}>
              <td>
                <Link href={`/admin/cupons?id=${coupon.id}`} className="btn btn-quiet btn-row">
                  {coupon.code}
                </Link>
              </td>
              <td>{coupon.type === "PERCENT" ? `${coupon.value}%` : formatCents(coupon.value)}</td>
              <td>{formatCents(coupon.minSubtotalCents)}</td>
              <td>{coupon.expiresAt ? coupon.expiresAt.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "Não vence"}</td>
              <td>{coupon.active ? "Sim" : "Não"}</td>
            </tr>
          ))}
        </AdminTable>
      </section>
      <section>
        <h2 className="text-lg">{editing ? `Editar ${editing.code}` : "Novo cupom"}</h2>
        <CouponForm coupon={editing} />
        {editing && (
          <Link href="/admin/cupons" className="btn btn-quiet btn-small mt-5">
            Criar outro cupom
          </Link>
        )}
      </section>
    </div>
  );
}
