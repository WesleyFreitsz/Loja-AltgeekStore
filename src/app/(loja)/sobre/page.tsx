import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Sobre a loja" };

export default function AboutPage() {
  return (
    <article className="mx-auto w-[min(100%-2rem,42rem)] py-14">
      <h1 className="text-2xl">Uma loja que não vende nada</h1>
      <div className="mt-6 grid gap-5">
        <p>
          A AltGeekStore é um projeto de portfólio de Wesley Freitas, desenvolvedor em Londrina. As camisetas, os moletons e os
          acessórios são desenhos feitos para esta página. Nenhum deles existe fora daqui.
        </p>
        <h2 className="mt-4 text-xl">O que funciona de verdade</h2>
        <p>
          O estoque é por tamanho e diminui quando você faz o pedido. O preço, o cupom e o frete são calculados no servidor. O
          pedido espera o Pix por 30 minutos e, se ele não chega, as peças voltam para a loja.
        </p>
        <h2 className="mt-4 text-xl">O que é de mentira</h2>
        <p>
          O Pix é simulado e o código não vale em nenhum banco. Nada é cobrado, nada é enviado e nenhum e-mail sai daqui. Use nome,
          e-mail e endereço inventados. Não pedimos cartão nem CPF.
        </p>
        <p>
          O código está{" "}
          <a href="https://github.com/WesleyFreitsz/Loja-AltgeekStore" className="link">
            no GitHub
          </a>
          . Para falar comigo, use a{" "}
          <Link href="/contato" className="link">
            página de contato
          </Link>{" "}
          ou o{" "}
          <a href="https://www.linkedin.com/in/wesleyfreitasz/" className="link">
            LinkedIn
          </a>
          .
        </p>
      </div>
    </article>
  );
}
