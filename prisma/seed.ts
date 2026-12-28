import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import { SIZES } from "../src/lib/catalog";
import { OFFICIAL_STORE } from "../src/lib/official-store";
import { foldText, slugify } from "../src/lib/text";

if (process.env.NODE_ENV === "production") throw new Error("O seed não roda com NODE_ENV=production.");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

type SeedProduct = Pick<Prisma.ProductCreateInput, "name" | "category" | "priceCents" | "description"> & {
  storePath: string;
  stock: Record<string, number>;
};

const clothes = (...stock: number[]) => Object.fromEntries(stock.map((quantity, index) => [SIZES[index], quantity]));

const products: SeedProduct[] = [
  {
    name: "Camiseta Kitsune da Lua Rosa",
    category: "TSHIRT",
    priceCents: 95_60,
    description: "Camiseta Kitsune da Lua Rosa com máscara mini no peito e arte rosa de raposa, cerejeiras e torii nas costas. Estampa da Alt Geek Store.",
    storePath: "camiseta/kitsune-da-lua-rosa-frente-e-costas-484209.html",
    stock: clothes(2, 4, 6, 5, 3, 2, 1, 1),
  },
  {
    name: "Camiseta Boo!",
    category: "TSHIRT",
    priceCents: 62_70,
    description: "Camiseta branca Boo! com dois fantasmas rosa e lettering divertido na frente. Estampa de Halloween em tons de rosa, da Alt Geek Store.",
    storePath: "camiseta/boo-fantasmas-rosa-483960.html",
    stock: clothes(1, 3, 5, 4, 2, 2, 0, 0),
  },
  {
    name: "Camiseta Ceifadora da Lua Rosa",
    category: "TSHIRT",
    priceCents: 62_70,
    description: "Camiseta Ceifadora da Lua Rosa com gato preto, cerejeiras e lua rosa na estampa frontal. Malha preta e costas lisas, da Alt Geek Store.",
    storePath: "camiseta/ceifadora-da-lua-rosa-estampa-frontal-484222.html",
    stock: clothes(2, 5, 6, 4, 3, 1, 1, 0),
  },
  {
    name: "Caneca Funcionando por Obrigação",
    category: "ACCESSORY",
    priceCents: 60_70,
    description: "Caneca Funcionando por Obrigação com gato geek de fones, café e flores de cerejeira em rosa. Estampa de um lado, com o outro em branco, da Alt Geek Store.",
    storePath: "caneca/funcionando-por-obrigacao-gato-geek-484200.html",
    stock: { Único: 12 },
  },
  {
    name: "Camiseta Akuma",
    category: "TSHIRT",
    priceCents: 62_70,
    description: "Camiseta branca Akuma com retrato de anime em preto, branco e rosa, flores e lettering frontal. Uma estampa da Alt Geek Store.",
    storePath: "camiseta/akuma-estampa-anime-rosa-483963.html",
    stock: clothes(0, 3, 4, 4, 2, 1, 0, 0),
  },
  {
    name: "Caneca Gato da Meia-Noite",
    category: "ACCESSORY",
    priceCents: 60_70,
    description: "Caneca Gato da Meia-Noite com gato preto e lua crescente dourada. Uma estampa gótica da Alt Geek Store para o café de todo dia ou para dar de presente.",
    storePath: "caneca/gato-da-meia-noite-lua-crescente-483970.html",
    stock: { Único: 8 },
  },
  {
    name: "Moletom Arcada da Neblina",
    category: "HOODIE",
    priceCents: 204_30,
    description: "Moletom canguru preto com uma arcada gótica dourada, lua crescente e velas. Estampa frontal da coleção Depois da Meia-Noite.",
    storePath: "moletom/arcada-da-neblina-moletom-preto-483968.html",
    stock: clothes(1, 2, 4, 3, 2, 1, 1, 0),
  },
  {
    name: "Ecobag Mariposa do Eclipse",
    category: "ACCESSORY",
    priceCents: 52_70,
    description: "Ecobag Mariposa do Eclipse com estampa dourada e roxa, asas abertas e um eclipse lunar. Conheça a coleção Depois da Meia-Noite da Alt Geek Store.",
    storePath: "ecobag/mariposa-do-eclipse-eco-bag-gotica-483980.html",
    stock: { Único: 15 },
  },
  {
    name: "Camiseta Gato da Meia-Noite",
    category: "TSHIRT",
    priceCents: 95_60,
    description: "Camiseta preta Gato da Meia-Noite, com lua dourada pequena no peito e estampa de gato mais baixa nas costas. Da coleção gótica Depois da Meia-Noite.",
    storePath: "camiseta/gato-da-meia-noite-frente-e-costas-484036.html",
    stock: clothes(1, 3, 5, 5, 3, 2, 1, 1),
  },
  {
    name: "Camiseta Akatsuki",
    category: "TSHIRT",
    priceCents: 62_70,
    description: "Camiseta preta Akatsuki com nuvem vermelha em uma estampa mini no peito. Uma referência discreta de anime, da Alt Geek Store.",
    storePath: "camiseta/akatsuki-nuvem-vermelha-no-peito-483978.html",
    stock: clothes(3, 6, 8, 7, 4, 2, 2, 1),
  },
  {
    name: "Camiseta Spooky Vibes",
    category: "TSHIRT",
    priceCents: 62_70,
    description: "Camiseta Spooky Vibes com estampa mini dourada de mão de esqueleto no peito. Estilo gótico com clima de Halloween, da Alt Geek Store.",
    storePath: "camiseta/spooky-vibes-estampa-gotica-483940.html",
    stock: clothes(2, 4, 5, 3, 1, 0, 0, 0),
  },
  {
    name: "Camiseta Coven Club",
    category: "TSHIRT",
    priceCents: 62_70,
    description: "Camiseta Coven Club com lua dourada, vassouras e poções em roxo. Estampa de bruxaria do catálogo clássico da Alt Geek Store em várias opções de cor.",
    storePath: "camiseta/coven-club-lua-e-vassouras-484104.html",
    stock: clothes(2, 3, 4, 4, 2, 1, 1, 1),
  },
  {
    name: "Camiseta Só os Loucos Sabem",
    category: "TSHIRT",
    priceCents: 62_70,
    description: "Camiseta Charlie Brown Jr. Só os Loucos Sabem com caveira e skate em estampa mini no peito. Arte do catálogo clássico da Alt Geek Store.",
    storePath: "camiseta/charlie-brown-jr-so-os-loucos-sabem-484113.html",
    stock: clothes(1, 4, 6, 5, 3, 2, 1, 0),
  },
  {
    name: "Caneca Arcada da Neblina",
    category: "ACCESSORY",
    priceCents: 60_70,
    description: "Caneca Arcada da Neblina com arcos dourados e ilustração gótica. Uma peça da coleção Depois da Meia-Noite para o café ou para dar de presente.",
    storePath: "caneca/arcada-da-neblina-arte-gotica-484110.html",
    stock: { Único: 0 },
  },
  {
    name: "Camiseta Dia de Treinar Perninha",
    category: "TSHIRT",
    priceCents: 62_70,
    description: "Camiseta Dia de Treinar Perninha com estampa grande na frente, personagem anime e tema de academia. Costas lisas, da Alt Geek Store.",
    storePath: "camiseta/dia-de-treinar-perninha-estampa-frontal-grande-484217.html",
    stock: clothes(2, 4, 4, 2, 1, 1, 0, 0),
  },
  {
    name: "Camiseta Mariposa do Eclipse",
    category: "TSHIRT",
    priceCents: 95_60,
    description: "Camiseta preta Mariposa do Eclipse com símbolo pequeno no peito e estampa gótica em dourado e roxo nas costas. Coleção Depois da Meia-Noite.",
    storePath: "camiseta/mariposa-do-eclipse-frente-e-costas-483990.html",
    stock: clothes(0, 2, 3, 3, 2, 1, 1, 1),
  },
];

const coupons: Prisma.CouponCreateManyInput[] = [
  { code: "DEMO20", type: "PERCENT", value: 20 },
  { code: "GEEK10", type: "PERCENT", value: 10, minSubtotalCents: 100_00 },
  { code: "BEMVINDO", type: "FIXED", value: 20_00, minSubtotalCents: 50_00 },
];

const banners: Prisma.BannerCreateManyInput[] = [
  {
    title: "Depois da Meia-Noite",
    subtitle: "Mariposa, gato preto e arcada gótica, em dourado e vinho. Na camiseta, no moletom, na caneca e na ecobag.",
    image: "/products/art/ecobag-mariposa-do-eclipse.webp",
    link: "/catalogo?busca=meia-noite",
    tone: "PINK",
    position: 0,
  },
  {
    title: "Kitsune e Ceifadora",
    subtitle: "Raposa, gato preto e cerejeira em rosa forte, sobre malha preta.",
    image: "/products/art/camiseta-kitsune-da-lua-rosa.webp",
    link: "/catalogo?busca=lua+rosa",
    tone: "PINK",
    position: 1,
  },
  {
    title: "Cupom de teste DEMO20",
    subtitle: "20% de desconto só nesta demonstração, até na caneca do gato cansado. Na loja oficial ele não existe.",
    image: "/products/caneca-funcionando-por-obrigacao.webp",
    link: "/catalogo",
    tone: "YELLOW",
    position: 2,
  },
];

const { count: retired } = await prisma.product.deleteMany({ where: { image: { endsWith: ".svg" } } });
await prisma.orderItem.updateMany({ where: { image: { endsWith: ".svg" } }, data: { image: "/products/art/camiseta-boo.webp" } });
await prisma.banner.deleteMany({ where: { image: { startsWith: "/stickers/" } } });
await prisma.coupon.deleteMany({ where: { code: "INAUGURA20" } });

const now = Date.now();
for (const [rank, { stock, storePath, ...product }] of products.entries()) {
  const slug = slugify(product.name);
  await prisma.product.upsert({
    where: { slug },
    update: {},
    create: {
      ...product,
      slug,
      image: `/products/${slug}.webp`,
      storeUrl: OFFICIAL_STORE + storePath,
      searchText: foldText(`${product.name} ${product.description}`),
      createdAt: new Date(now - rank * 60_000),
      variants: { create: Object.entries(stock).map(([size, quantity]) => ({ size, stock: quantity })) },
    },
  });
}
await prisma.coupon.createMany({ data: coupons, skipDuplicates: true });
if ((await prisma.banner.count()) === 0) await prisma.banner.createMany({ data: banners });
await prisma.$disconnect();
console.log(`${products.length} produtos, cupons e banners prontos.${retired > 0 ? ` ${retired} produtos da versão antiga saíram.` : ""}`);
