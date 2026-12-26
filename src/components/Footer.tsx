import Link from "next/link";
import { OfficialStoreLink } from "./OfficialStoreLink";

export function Footer() {
  return (
    <footer className="footer">
      <div className="shell flex flex-wrap items-center justify-between gap-x-10 gap-y-5 py-8">
        <p className="max-w-[44ch]">
          <strong>Projeto de portfólio, sem fins comerciais.</strong> Os produtos existem e estão à venda na loja oficial. Feito por
          Wesley Freitas.
        </p>
        <nav aria-label="Rodapé" className="flex flex-wrap gap-4">
          <OfficialStoreLink className="btn btn-purple btn-small">Ir para a loja oficial</OfficialStoreLink>
          <Link href="/sobre" className="btn btn-quiet btn-small">
            Sobre a loja
          </Link>
          <Link href="/contato" className="btn btn-quiet btn-small">
            Contato
          </Link>
          <a href="https://github.com/WesleyFreitsz/Loja-AltgeekStore" className="btn btn-quiet btn-small">
            Código no GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
