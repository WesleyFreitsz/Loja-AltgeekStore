export interface Artwork {
  src: string;
  label: string;
}

const PIECES = [
  ["camiseta-kitsune-da-lua-rosa", "Camiseta Kitsune da Lua Rosa"],
  ["camiseta-ceifadora-da-lua-rosa", "Camiseta Ceifadora da Lua Rosa"],
  ["camiseta-mariposa-do-eclipse", "Camiseta Mariposa do Eclipse"],
  ["camiseta-gato-da-meia-noite", "Camiseta Gato da Meia-Noite"],
  ["camiseta-dia-de-treinar-perninha", "Camiseta Dia de Treinar Perninha"],
  ["camiseta-coven-club", "Camiseta Coven Club"],
  ["camiseta-boo", "Camiseta Boo!"],
  ["camiseta-akuma", "Camiseta Akuma"],
  ["camiseta-akatsuki", "Camiseta Akatsuki"],
  ["camiseta-so-os-loucos-sabem", "Camiseta Só os Loucos Sabem"],
  ["camiseta-spooky-vibes", "Camiseta Spooky Vibes"],
  ["moletom-arcada-da-neblina", "Moletom Arcada da Neblina"],
  ["caneca-funcionando-por-obrigacao", "Caneca Funcionando por Obrigação"],
  ["caneca-gato-da-meia-noite", "Caneca Gato da Meia-Noite"],
  ["caneca-arcada-da-neblina", "Caneca Arcada da Neblina"],
  ["ecobag-mariposa-do-eclipse", "Ecobag Mariposa do Eclipse"],
];

const PRINTS = [
  ["camiseta-kitsune-da-lua-rosa", "Máscara de kitsune, no peito"],
  ["ecobag-mariposa-do-eclipse", "Mariposa"],
  ["camiseta-mariposa-do-eclipse", "Eclipse, no peito"],
  ["camiseta-gato-da-meia-noite", "Lua crescente, no peito"],
  ["moletom-arcada-da-neblina", "Arcada gótica"],
  ["camiseta-coven-club", "Coven Club"],
  ["camiseta-boo", "Fantasmas Boo!"],
  ["camiseta-akuma", "Akuma"],
  ["camiseta-akatsuki", "Nuvem vermelha"],
  ["camiseta-so-os-loucos-sabem", "Caveira com skate"],
  ["camiseta-spooky-vibes", "Mão de esqueleto"],
];

export const PRODUCT_ART: Artwork[] = PIECES.map(([slug, label]) => ({ src: `/products/${slug}.webp`, label }));

export const PRINT_ART: Artwork[] = PRINTS.map(([slug, label]) => ({ src: `/products/art/${slug}.webp`, label: `Estampa: ${label}` }));

export const BANNER_ART = [...PRINT_ART, ...PRODUCT_ART];

export function photoOf(image: string): string {
  return image.replace("/products/", "/products/photos/");
}

export function printOf(image: string): Artwork | undefined {
  const src = image.replace("/products/", "/products/art/");
  return PRINT_ART.find((print) => print.src === src);
}
