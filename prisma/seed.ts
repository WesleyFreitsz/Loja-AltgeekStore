import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import { foldText, slugify } from "../src/lib/text";

if (process.env.NODE_ENV === "production") throw new Error("O seed não roda com NODE_ENV=production.");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

type SeedProduct = Pick<Prisma.ProductCreateInput, "name" | "category" | "priceCents" | "image" | "description"> & {
  details: string[];
  stock: Record<string, number>;
};

const COTTON = ["Algodão 30.1 penteado", "Gola canelada", "Modelagem reta, veste do mesmo jeito em todo mundo"];
const FLEECE = ["Moletom flanelado por dentro", "Bolso canguru que cabe um controle", "Capuz com cordão"];

const products: SeedProduct[] = [
  {
    name: "Camiseta Vida Cheia",
    category: "TSHIRT",
    priceCents: 79_90,
    image: "/products/camiseta-coracao.svg",
    description: "Um coração de pixel inteiro, do jeito que você queria começar a segunda-feira. Malha lilás.",
    details: COTTON,
    stock: { P: 6, M: 9, G: 4, GG: 1 },
  },
  {
    name: "Camiseta Lámen da Madrugada",
    category: "TSHIRT",
    priceCents: 89_90,
    image: "/products/camiseta-lamen.svg",
    description: "Tigela de lámen com ovo, alga e uma cara satisfeita. Para quem janta às duas da manhã.",
    details: COTTON,
    stock: { PP: 2, P: 5, M: 7, G: 7, GG: 3 },
  },
  {
    name: "Camiseta Fantasma Tímido",
    category: "TSHIRT",
    priceCents: 79_90,
    image: "/products/camiseta-fantasma.svg",
    description: "Ele até queria te assustar, mas ficou com vergonha. Malha roxa escura.",
    details: COTTON,
    stock: { P: 0, M: 3, G: 5, GG: 2 },
  },
  {
    name: "Camiseta Deu Vinte",
    category: "TSHIRT",
    priceCents: 84_90,
    image: "/products/camiseta-d20.svg",
    description: "O dado de vinte lados parado no número certo. Não garantimos que ajude na mesa.",
    details: COTTON,
    stock: { P: 4, M: 6, G: 0, GG: 2, XGG: 1 },
  },
  {
    name: "Moletom Gato Gamer",
    category: "HOODIE",
    priceCents: 249_90,
    image: "/products/moletom-gato.svg",
    description: "Capuz com orelhas, controle no peito e duas vidas sobrando na manga.",
    details: [...FLEECE, "Orelhas costuradas, não caem na lavagem"],
    stock: { P: 3, M: 4, G: 2, GG: 1 },
  },
  {
    name: "Moletom Robô Amigo",
    category: "HOODIE",
    priceCents: 229_90,
    image: "/products/moletom-robo.svg",
    description: "Um robô que sorri com cinco dentes amarelos. Funciona sem bateria.",
    details: FLEECE,
    stock: { P: 2, M: 5, G: 5, GG: 0 },
  },
  {
    name: "Moletom Chá com Bolinha",
    category: "HOODIE",
    priceCents: 219_90,
    image: "/products/moletom-boba.svg",
    description: "Chá de boba feliz sobre moletom creme. Combina com fila de cafeteria.",
    details: FLEECE,
    stock: { M: 3, G: 3, GG: 2 },
  },
  {
    name: "Moletom Modo Noturno",
    category: "HOODIE",
    priceCents: 239_90,
    image: "/products/moletom-lua.svg",
    description: "Lua no peito, estrelas nas mangas e capuz fundo para esconder a cara de sono.",
    details: FLEECE,
    stock: { P: 1, M: 2, G: 4, GG: 4, XGG: 2 },
  },
  {
    name: "Meia Três Vidas",
    category: "ACCESSORY",
    priceCents: 34_90,
    image: "/products/meia-vidas.svg",
    description: "Dois corações cheios e um vazio. Você já tropeçou hoje.",
    details: ["Algodão com elastano", "Cano alto", "Vendida em par"],
    stock: { "33-38": 12, "39-44": 8 },
  },
  {
    name: "Ecobag Espada Inicial",
    category: "ACCESSORY",
    priceCents: 49_90,
    image: "/products/ecobag-espada.svg",
    description: "É perigoso ir ao mercado sem nada. Leva até doze quilos de loot.",
    details: ["Lona de algodão cru", "Alça amarela reforçada", "38 x 42 cm"],
    stock: { Único: 15 },
  },
  {
    name: "Boné Estrela Bônus",
    category: "ACCESSORY",
    priceCents: 69_90,
    image: "/products/bone-estrela.svg",
    description: "Boné roxo de aba rosa com uma estrela que não deixa ninguém invencível.",
    details: ["Sarja de algodão", "Regulagem de metal", "Estrela bordada"],
    stock: { Único: 1 },
  },
  {
    name: "Caneca Poção de Café",
    category: "ACCESSORY",
    priceCents: 44_90,
    image: "/products/caneca-pocao.svg",
    description: "Recupera mana até as dez da manhã. Depois disso é só cerâmica mesmo.",
    details: ["Cerâmica", "325 ml", "Vai ao micro-ondas"],
    stock: { Único: 0 },
  },
];

const coupons: Prisma.CouponCreateManyInput[] = [
  { code: "INAUGURA20", type: "PERCENT", value: 20 },
  { code: "GEEK10", type: "PERCENT", value: 10, minSubtotalCents: 100_00 },
  { code: "BEMVINDO", type: "FIXED", value: 20_00, minSubtotalCents: 50_00 },
];

const banners: Prisma.BannerCreateManyInput[] = [
  {
    title: "Moletom que abraça de volta",
    subtitle: "Quatro modelos ilustrados, do gato gamer ao robô amigo. Estoque pequeno e contado por tamanho.",
    image: "/stickers/moletons.png",
    link: "/catalogo?categoria=moletons",
    tone: "PINK",
    position: 0,
  },
  {
    title: "Cupom INAUGURA20",
    subtitle: "20% de desconto em tudo. Cole o código no carrinho.",
    image: "/stickers/presente.png",
    link: "/catalogo",
    tone: "YELLOW",
    position: 1,
  },
  {
    title: "Frete grátis",
    subtitle: "Em compras a partir de R$ 200 em produtos.",
    image: "/stickers/caminhao.png",
    link: "/catalogo",
    tone: "CYAN",
    position: 2,
  },
];

const FEATURED_FIRST = [4, 1, 10, 0, 3, 8, 7, 9, 5, 2, 11, 6];

const now = Date.now();
for (const [rank, index] of FEATURED_FIRST.entries()) {
  const { stock, ...product } = products[index];
  const slug = slugify(product.name);
  await prisma.product.upsert({
    where: { slug },
    update: {},
    create: {
      ...product,
      slug,
      searchText: foldText(`${product.name} ${product.description}`),
      createdAt: new Date(now - rank * 60_000),
      variants: { create: Object.entries(stock).map(([size, quantity]) => ({ size, stock: quantity })) },
    },
  });
}
await prisma.coupon.createMany({ data: coupons, skipDuplicates: true });
if ((await prisma.banner.count()) === 0) await prisma.banner.createMany({ data: banners });
await prisma.$disconnect();
console.log("Produtos, cupons e banners prontos.");
