import Link from "next/link";
import { CATEGORIES, CATEGORY_KEYS } from "@/lib/catalog";
import { loadCart, readCart } from "@/server/cart";
import { getUser } from "@/server/session";

const navLink = "inline-flex min-h-11 items-center font-bold hover:text-pink";

export async function Header() {
  const [cart, user] = await Promise.all([readCart().then(loadCart), getUser()]);
  const itemCount = cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <header className="bg-ink text-sm text-white">
      <p className="bg-ink-soft px-4 py-1.5 text-center">
        Loja de demonstração: nada é cobrado nem enviado.{" "}
        <Link href="/sobre" className="underline underline-offset-2 hover:text-pink">
          Entenda
        </Link>
      </p>
      <div className="shell flex flex-wrap items-center gap-x-6 gap-y-1 py-3">
        <Link href="/" className="mr-auto inline-flex min-h-11 items-center font-display text-xl text-pink">
          AltGeekStore
        </Link>
        <nav aria-label="Sua conta" className="flex gap-5 md:order-last">
          {user?.role === "ADMIN" && (
            <Link href="/admin" className={navLink}>
              Painel
            </Link>
          )}
          <Link href={user ? "/conta" : "/login"} className={navLink}>
            {user ? "Conta" : "Entrar"}
          </Link>
          <Link href="/carrinho" className={navLink}>
            Carrinho
            {itemCount > 0 && (
              <span className="ml-2 rounded-sm bg-pink px-1.5 text-ink">
                {itemCount}
                <span className="sr-only"> itens</span>
              </span>
            )}
          </Link>
        </nav>
        <form action="/catalogo" role="search" className="flex w-full md:w-72">
          <label htmlFor="busca-topo" className="sr-only">
            Buscar produto
          </label>
          <input
            id="busca-topo"
            name="busca"
            type="search"
            maxLength={60}
            placeholder="Buscar: lámen, robô, gato"
            className="h-11 min-w-0 grow rounded-l-md border-2 border-pink bg-white px-3 text-ink placeholder:text-muted"
          />
          <button type="submit" className="h-11 rounded-r-md bg-pink px-4 font-bold text-ink hover:bg-white">
            Buscar
          </button>
        </form>
      </div>
      <nav aria-label="Categorias" className="shell flex flex-wrap gap-x-5 pb-2">
        <Link href="/catalogo" className={navLink}>
          Tudo
        </Link>
        {CATEGORY_KEYS.map((key) => (
          <Link key={key} href={`/catalogo?categoria=${CATEGORIES[key].slug}`} className={navLink}>
            {CATEGORIES[key].label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
