import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HoloLight } from "@/components/HoloLight";
import { OpenAtTop } from "@/components/OpenAtTop";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#conteudo" className="btn btn-quiet sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-30 focus:px-5 focus:py-3">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" className="grow">
        {children}
      </main>
      <Footer />
      <HoloLight />
      <OpenAtTop />
    </>
  );
}
