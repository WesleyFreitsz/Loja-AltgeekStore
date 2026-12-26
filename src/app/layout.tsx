import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource/m-plus-1-code/latin-400.css";
import "@fontsource/m-plus-1-code/latin-700.css";
import "@fontsource/zen-kaku-gothic-new/latin-400.css";
import "@fontsource/zen-kaku-gothic-new/latin-700.css";
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "AltGeekStore: camiseta, moletom, caneca e ecobag", template: "%s | AltGeekStore" },
  description: "Demonstração da Alt Geek Store: estampas góticas e geek, estoque por tamanho e pagamento Pix simulado. A compra de verdade é na Uma Penca.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
