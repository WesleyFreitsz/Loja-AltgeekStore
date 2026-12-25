import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:bg-white focus:p-3 focus:font-bold">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" className="grow">
        {children}
      </main>
      <Footer />
    </>
  );
}
