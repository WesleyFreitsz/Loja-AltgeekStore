import { cache } from "react";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { bySize, CATEGORIES, CATEGORY_KEYS, SIZES } from "@/lib/catalog";
import { centsFromInput } from "@/lib/money";
import { foldText } from "@/lib/text";
import { prisma } from "./db";
import { expireStaleOrders } from "./orders";

export const SORTS = { novos: "Mais novos", "menor-preco": "Menor preço", "maior-preco": "Maior preço" } as const;

export const filterSchema = z.object({
  categoria: z
    .string()
    .transform((slug) => CATEGORY_KEYS.find((key) => CATEGORIES[key].slug === slug))
    .optional()
    .catch(undefined),
  tamanho: z.enum(SIZES).optional().catch(undefined),
  busca: z.string().trim().max(60).optional().catch(undefined),
  ate: centsFromInput.optional().catch(undefined),
  ordem: z.enum(["novos", "menor-preco", "maior-preco"]).catch("novos"),
});

export type Filters = z.infer<typeof filterSchema>;

const ORDER_BY = {
  novos: { createdAt: "desc" },
  "menor-preco": { priceCents: "asc" },
  "maior-preco": { priceCents: "desc" },
} satisfies Record<Filters["ordem"], Prisma.ProductOrderByWithRelationInput>;

const cardSelect = {
  id: true,
  slug: true,
  name: true,
  image: true,
  category: true,
  priceCents: true,
  variants: { where: { stock: { gt: 0 } }, select: { id: true } },
} satisfies Prisma.ProductSelect;

export type ProductCard = Prisma.ProductGetPayload<{ select: typeof cardSelect }>;

// shortcut: o catálogo mostra até 60 produtos sem paginar, trocar por paginação quando passar disso
export async function listProducts(filters: Partial<Filters> = {}, take = 60): Promise<ProductCard[]> {
  await expireStaleOrders();
  return prisma.product.findMany({
    where: {
      active: true,
      category: filters.categoria,
      priceCents: { lte: filters.ate },
      searchText: { contains: foldText(filters.busca ?? "") },
      variants: filters.tamanho && { some: { size: filters.tamanho, stock: { gt: 0 } } },
    },
    orderBy: [ORDER_BY[filters.ordem ?? "novos"], { id: "asc" }],
    take,
    select: cardSelect,
  });
}

export function listRelated(product: { id: string; category: ProductCard["category"] }): Promise<ProductCard[]> {
  return prisma.product.findMany({
    where: { active: true, category: product.category, id: { not: product.id } },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    take: 3,
    select: cardSelect,
  });
}

export const findProduct = cache(async (slug: string) => {
  await expireStaleOrders();
  const product = await prisma.product.findUnique({ where: { slug, active: true }, include: { variants: true } });
  product?.variants.sort(bySize);
  return product;
});

export function listFavorites(userId: string): Promise<ProductCard[]> {
  return prisma.product.findMany({
    where: { active: true, favorites: { some: { userId } } },
    orderBy: { name: "asc" },
    select: cardSelect,
  });
}

export async function isFavorite(userId: string, productId: string): Promise<boolean> {
  return (await prisma.favorite.count({ where: { userId, productId } })) > 0;
}

export async function toggleFavorite(userId: string, productId: string): Promise<void> {
  const { count } = await prisma.favorite.deleteMany({ where: { userId, productId } });
  if (count === 0) await prisma.favorite.createMany({ data: [{ userId, productId }], skipDuplicates: true });
}
