import type { Category, Tone } from "@/generated/prisma/enums";

export const CATEGORIES: Record<Category, { slug: string; label: string; singular: string; tile: string }> = {
  TSHIRT: { slug: "camisetas", label: "Camisetas", singular: "Camiseta", tile: "bg-tee" },
  HOODIE: { slug: "moletons", label: "Moletons", singular: "Moletom", tile: "bg-hoodie" },
  ACCESSORY: { slug: "acessorios", label: "Acessórios", singular: "Acessório", tile: "bg-accessory" },
};

export const CATEGORY_KEYS = Object.keys(CATEGORIES) as Category[];

export const TONES: Record<Tone, { label: string; tile: string }> = {
  PINK: { label: "Rosa", tile: "bg-hoodie" },
  YELLOW: { label: "Amarelo", tile: "bg-tee" },
  CYAN: { label: "Ciano", tile: "bg-accessory" },
};

export const SIZES = ["PP", "P", "M", "G", "GG", "XGG", "33-38", "39-44", "Único"] as const;

export function bySize(a: { size: string }, b: { size: string }): number {
  return SIZES.findIndex((size) => size === a.size) - SIZES.findIndex((size) => size === b.size);
}

export type TileSize = "big" | "wide" | "small" | "strip";

const GROUPS: TileSize[][] = [
  ["big", "small", "small", "wide"],
  ["small", "small", "big", "wide"],
];
const LAST_ROW: TileSize[][] = [[], ["strip"], ["wide", "wide"], ["wide", "small", "small"]];

export function sheetLayout(count: number): TileSize[] {
  const groups = Array.from({ length: Math.floor(count / 4) }, (_, index) => GROUPS[index % 2]);
  return [...groups.flat(), ...LAST_ROW[count % 4]];
}
