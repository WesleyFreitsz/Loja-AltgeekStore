import { saveProductAction } from "@/actions/admin";
import type { Prisma } from "@/generated/prisma/client";
import { PRODUCT_ART } from "@/lib/artwork";
import { CATEGORIES, CATEGORY_KEYS, SIZES } from "@/lib/catalog";
import { centsToInput } from "@/lib/money";
import { OFFICIAL_STORE } from "@/lib/official-store";
import { ActionForm, Checkbox, Field, Select, SubmitButton, TextArea } from "./ActionForm";

type Product = Prisma.ProductGetPayload<{ include: { variants: true } }>;

export function ProductForm({ product }: { product?: Product }) {
  const stockOf = (size: string) => product?.variants.find((variant) => variant.size === size)?.stock ?? "";
  return (
    <ActionForm action={saveProductAction.bind(null, product?.id ?? null)} className="card mt-5 grid max-w-4xl gap-4 p-5 sm:grid-cols-6">
      <Field name="name" label="Nome" defaultValue={product?.name} required maxLength={60} className="sm:col-span-4" />
      <Field
        name="price"
        label="Preço (R$)"
        defaultValue={product && centsToInput(product.priceCents)}
        required
        inputMode="decimal"
        placeholder="89,90"
        className="sm:col-span-2"
      />
      <Select name="category" label="Categoria" defaultValue={product?.category} className="sm:col-span-2">
        {CATEGORY_KEYS.map((key) => (
          <option key={key} value={key}>
            {CATEGORIES[key].singular}
          </option>
        ))}
      </Select>
      <Select name="image" label="Imagem" defaultValue={product?.image} className="sm:col-span-4">
        {PRODUCT_ART.map(({ src, label }) => (
          <option key={src} value={src}>
            {label}
          </option>
        ))}
      </Select>
      <Field
        name="storeUrl"
        label="Anúncio na loja oficial (em branco, o botão de compra não aparece)"
        defaultValue={product?.storeUrl ?? ""}
        type="url"
        placeholder={OFFICIAL_STORE}
        className="sm:col-span-6"
      />
      <TextArea name="description" label="Descrição" defaultValue={product?.description} required rows={4} maxLength={400} className="sm:col-span-3" />
      <TextArea name="details" label="Detalhes, um por linha" defaultValue={product?.details.join("\n")} rows={4} className="sm:col-span-3" />
      <fieldset className="sm:col-span-6">
        <legend className="font-bold">Estoque por tamanho</legend>
        <p className="mb-2 text-sm">Em branco, o tamanho não aparece na loja. Vendas feitas enquanto você edita não se perdem.</p>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {SIZES.map((size) => (
            <div key={size}>
              <input type="hidden" name={`previous-${size}`} value={stockOf(size)} />
              <Field name={`stock-${size}`} label={size} defaultValue={stockOf(size)} type="number" min={0} max={9999} />
            </div>
          ))}
        </div>
      </fieldset>
      <div className="sm:col-span-6">
        <Checkbox name="active" label="Mostrar na loja" defaultChecked={product?.active ?? true} />
      </div>
      <div className="sm:col-span-6">
        <SubmitButton pendingLabel="Salvando">Salvar produto</SubmitButton>
      </div>
    </ActionForm>
  );
}
