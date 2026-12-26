import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { Category, CouponType, Tone } from "@/generated/prisma/enums";
import { BANNER_ART, PRODUCT_ART } from "@/lib/artwork";
import { SIZES } from "@/lib/catalog";
import { centsFromInput } from "@/lib/money";
import { isOfficialStoreUrl, OFFICIAL_STORE } from "@/lib/official-store";
import { foldText, slugify } from "@/lib/text";
import { prisma } from "./db";
import { AppError, isUniqueViolation } from "./errors";

const text = (max: number) => z.string().trim().min(1, "Preencha este campo").max(max, `Use até ${max} caracteres`);
const checkbox = z.literal("on").optional().transform(Boolean);
const artwork = (options: { src: string }[]) =>
  z.string().refine((src) => options.some((option) => option.src === src), "Escolha uma imagem da lista");

const productSchema = z.object({
  name: text(60).refine(slugify, "Use ao menos uma letra de A a Z ou um número"),
  description: text(400),
  details: z
    .string()
    .transform((value) => value.split("\n").map((line) => line.trim()).filter(Boolean))
    .pipe(z.array(z.string().max(80, "Cada linha aceita até 80 caracteres")).max(8, "Use até 8 linhas")),
  price: centsFromInput.pipe(z.number().min(100, "O preço mínimo é R$ 1,00")),
  category: z.enum(Category),
  image: artwork(PRODUCT_ART),
  storeUrl: z
    .string()
    .trim()
    .refine((url) => !url || isOfficialStoreUrl(url), `Use um endereço que comece com ${OFFICIAL_STORE}`)
    .transform((url) => url || null),
  active: checkbox,
});

const stockSchema = z.union([z.literal("").transform(() => null), z.coerce.number().int().min(0).max(9999)]);

function parseVariants(form: FormData) {
  return SIZES.map((size) => {
    const stock = stockSchema.safeParse(form.get(`stock-${size}`) ?? "");
    const previous = stockSchema.safeParse(form.get(`previous-${size}`) ?? "");
    if (!stock.success || !previous.success) throw new AppError(`Estoque do tamanho ${size}: use um número de 0 a 9999.`);
    return { size, stock: stock.data, previous: previous.data };
  });
}

async function saveVariants(tx: Prisma.TransactionClient, productId: string, variants: ReturnType<typeof parseVariants>) {
  for (const { size, stock, previous } of variants) {
    if (stock === previous) continue;
    if (stock === null) {
      await tx.variant.deleteMany({ where: { productId, size } });
    } else if (previous === null) {
      await tx.variant.create({ data: { productId, size, stock } });
    } else {
      const change = stock - previous;
      const { count } = await tx.variant.updateMany({
        where: { productId, size, stock: { gte: -change } },
        data: { stock: { increment: change } },
      });
      if (count === 0) throw new AppError(`O estoque do tamanho ${size} mudou enquanto você editava. Recarregue a página.`);
    }
  }
}

export async function saveProduct(id: string | null, form: FormData): Promise<string> {
  const { price, ...fields } = productSchema.parse(Object.fromEntries(form));
  const variants = parseVariants(form);
  const data = {
    ...fields,
    priceCents: price,
    searchText: foldText(`${fields.name} ${fields.description}`),
  };
  try {
    return await prisma.$transaction(async (tx) => {
      const product = id
        ? await tx.product.update({ where: { id }, data })
        : await tx.product.create({ data: { ...data, slug: slugify(fields.name) } });
      await saveVariants(tx, product.id, variants);
      return product.id;
    });
  } catch (error) {
    if (isUniqueViolation(error)) throw new AppError("Já existe um produto com esse nome ou esse tamanho. Recarregue a página.");
    throw error;
  }
}

const expiryDate = z
  .union([z.literal(""), z.iso.date("Use uma data válida")])
  .transform((date) => (date ? new Date(`${date}T23:59:59-03:00`) : null));

const couponSchema = z
  .object({
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,20}$/, "Use de 3 a 20 letras e números, sem espaço"),
    type: z.enum(CouponType),
    value: centsFromInput,
    minSubtotal: centsFromInput,
    expiresAt: expiryDate,
    active: checkbox,
  })
  .transform(({ minSubtotal, value, ...coupon }) => ({
    ...coupon,
    value: coupon.type === "PERCENT" ? value / 100 : value,
    minSubtotalCents: minSubtotal,
  }))
  .superRefine((coupon, context) => {
    const issue = (path: string, message: string) => context.addIssue({ code: "custom", path: [path], message });
    if (coupon.type === "PERCENT" && !(Number.isInteger(coupon.value) && coupon.value >= 1 && coupon.value <= 90)) {
      issue("value", "Use um número inteiro de 1 a 90");
    }
    if (coupon.type === "FIXED" && coupon.value < 1) issue("value", "Informe o valor do desconto");
    if (coupon.type === "FIXED" && coupon.minSubtotalCents <= coupon.value) {
      issue("minSubtotal", "Precisa ser maior que o desconto");
    }
  });

export async function saveCoupon(id: string | null, form: FormData): Promise<void> {
  const data = couponSchema.parse(Object.fromEntries(form));
  try {
    await (id ? prisma.coupon.update({ where: { id }, data }) : prisma.coupon.create({ data }));
  } catch (error) {
    if (isUniqueViolation(error)) throw new AppError("Já existe um cupom com esse código.");
    throw error;
  }
}

const bannerSchema = z.object({
  title: text(40),
  subtitle: text(120),
  link: z.string().trim().regex(/^\/(?![/\\])\S*$/, "Use um endereço da loja, como /catalogo"),
  image: artwork(BANNER_ART),
  tone: z.enum(Tone),
  position: z.coerce.number("Use um número").int().min(0).max(99),
  active: checkbox,
});

export async function saveBanner(id: string | null, form: FormData): Promise<void> {
  const data = bannerSchema.parse(Object.fromEntries(form));
  await (id ? prisma.banner.update({ where: { id }, data }) : prisma.banner.create({ data }));
}
