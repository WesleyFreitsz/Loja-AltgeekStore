import Link from "next/link";
import type { CSSProperties } from "react";
import { CATEGORIES, CATEGORY_KEYS } from "@/lib/catalog";
import { loadCart, readCart } from "@/server/cart";
import { getUser } from "@/server/session";
import { BagIcon, PanelIcon, UserIcon } from "./icons";
import { OfficialStoreLink } from "./OfficialStoreLink";

const face = (color: string) => ({ "--face": color }) as CSSProperties;

function SearchForm({ id, className }: { id: string; className: string }) {
  return (
    <form action="/catalogo" role="search" className={`search ${className}`}>
      <label htmlFor={id} className="sr-only">
        Buscar produto
      </label>
      <input id={id} name="busca" type="search" maxLength={60} placeholder="Buscar: kitsune, gato, lua" className="input min-w-0 grow" />
      <button type="submit" className="btn btn-purple btn-small">
        Buscar
      </button>
    </form>
  );
}

export async function Header() {
  const [cart, user] = await Promise.all([readCart().then(loadCart), getUser()]);
  const itemCount = cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <header className="contents">
      <div className="notice">
        <div className="shell flex items-center justify-between gap-3 py-1.5 sm:justify-center">
          <p>
            <strong>Aqui é demonstração</strong>
            <span className="max-sm:hidden">, nada é cobrado nem enviado</span>. A compra de verdade é na Uma Penca.
          </p>
          <OfficialStoreLink className="btn btn-quiet btn-small shrink-0">Loja oficial</OfficialStoreLink>
        </div>
      </div>
      <div className="topcard card shell">
        <Link href="/" className="logo sm:text-[1.375rem]">
          AltGeekStore
        </Link>
        <SearchForm id="busca-topo" className="mr-3 hidden min-w-0 max-w-[24rem] grow basis-40 md:flex" />
        <nav aria-label="Sua conta" className="flex gap-1 sm:gap-2">
          {user?.role === "ADMIN" && (
            <Link href="/admin" className="icon-button">
              <PanelIcon />
              <span className="sr-only lg:not-sr-only">Painel</span>
            </Link>
          )}
          <Link href={user ? "/conta" : "/login"} className="icon-button">
            <UserIcon />
            <span className="sr-only sm:not-sr-only">{user ? "Conta" : "Entrar"}</span>
          </Link>
          <Link href="/carrinho" className="icon-button">
            <span data-bag="">
              <BagIcon />
            </span>
            <span className="sr-only sm:not-sr-only">Sacola</span>
            {itemCount > 0 && (
              <span className="bag-count">
                {itemCount}
                <span className="sr-only"> {itemCount === 1 ? "item" : "itens"}</span>
              </span>
            )}
          </Link>
        </nav>
      </div>
      <div className="shell">
        <nav aria-label="Categorias" className="tabs">
          <Link href="/catalogo" className="tab sm:px-4" style={face("#ffffff")}>
            Tudo
          </Link>
          {CATEGORY_KEYS.map((key) => (
            <Link key={key} href={`/catalogo?categoria=${CATEGORIES[key].slug}`} className="tab sm:px-4" style={face(CATEGORIES[key].face)}>
              {CATEGORIES[key].label}
            </Link>
          ))}
        </nav>
        <SearchForm id="busca-celular" className="mt-4 md:hidden" />
      </div>
    </header>
  );
}
