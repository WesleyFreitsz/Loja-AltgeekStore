import Link from "next/link";

const footerLink = "inline-flex min-h-11 items-center font-bold hover:text-pink";

export function Footer() {
  return (
    <footer className="mt-auto bg-ink text-sm text-white">
      <div className="shell flex flex-wrap items-center justify-between gap-x-10 gap-y-2 py-6">
        <p>
          Projeto de portfólio de Wesley Freitas. Os produtos não existem.
        </p>
        <nav aria-label="Rodapé" className="flex flex-wrap gap-x-6">
          <Link href="/sobre" className={footerLink}>
            Sobre a loja
          </Link>
          <Link href="/contato" className={footerLink}>
            Contato
          </Link>
          <a href="https://github.com/WesleyFreitsz/Loja-AltgeekStore" className={footerLink}>
            Código no GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
