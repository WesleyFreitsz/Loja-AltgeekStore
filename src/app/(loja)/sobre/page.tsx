import type { Metadata } from "next";
import Link from "next/link";
import { OfficialStoreLink } from "@/components/OfficialStoreLink";

export const metadata: Metadata = { title: "Sobre a loja" };

export default function AboutPage() {
  return (
    <article className="mx-auto w-[min(100%-2rem,46rem)] pt-9">
      <h1 className="title-cut text-2xl">Os produtos existem, a compra daqui não</h1>
      <div className="card mt-9 grid gap-5 p-6 sm:p-10">
        <p>
          A Alt Geek Store é a loja de Wesley Freitas, desenvolvedor em Londrina. As camisetas, o moletom, as canecas e a ecobag são
          de verdade e são vendidas na Uma Penca. Este site é um projeto de portfólio, sem fins comerciais, feito para mostrar como
          uma loja dessas funciona por dentro.
        </p>
        <h2 className="perforated mt-3 pt-7 text-xl">O que funciona de verdade</h2>
        <p>
          O estoque é por tamanho e diminui quando você faz o pedido. O preço, o cupom e o frete são calculados no servidor. O
          pedido espera o Pix por 30 minutos e, se ele não chega, as peças voltam para a loja.
        </p>
        <h2 className="perforated mt-3 pt-7 text-xl">O que é de demonstração</h2>
        <p>
          O Pix é simulado e o código não vale em nenhum banco. O estoque, o frete e os cupons só existem aqui. Nada é cobrado, nada
          é enviado e nenhum e-mail sai daqui. Use nome, e-mail e endereço inventados. Não pedimos cartão nem CPF.
        </p>
        <div className="perforated mt-3 flex flex-wrap gap-4 pt-7">
          <OfficialStoreLink className="btn">Ir para a loja oficial</OfficialStoreLink>
          <Link href="/contato" className="btn btn-quiet">
            Falar comigo
          </Link>
          <a href="https://github.com/WesleyFreitsz/Loja-AltgeekStore" className="btn btn-quiet">
            Código no GitHub
          </a>
          <a href="https://www.linkedin.com/in/wesleyfreitasz/" className="btn btn-quiet">
            Perfil no LinkedIn
          </a>
        </div>
      </div>
    </article>
  );
}
