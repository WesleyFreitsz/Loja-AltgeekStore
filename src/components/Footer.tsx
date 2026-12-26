import Link from "next/link";

export function Footer() {
  return (
    <footer className="footer">
      <div className="shell flex flex-wrap items-center justify-between gap-x-10 gap-y-5 py-8">
        <p>
          <strong>Projeto de portfólio, sem fins comerciais.</strong>
          <br />
          Feito por Wesley Freitas. Os produtos não existem.
        </p>
        <nav aria-label="Rodapé" className="flex flex-wrap gap-4">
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
