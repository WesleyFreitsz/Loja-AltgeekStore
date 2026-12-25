import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: { default: "Painel", template: "%s | Painel" }, robots: { index: false } };

const SECTIONS = [
  ["/admin", "Pedidos"],
  ["/admin/produtos", "Produtos"],
  ["/admin/cupons", "Cupons"],
  ["/admin/banners", "Banners"],
  ["/admin/mensagens", "Mensagens"],
  ["/", "Ver a loja"],
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <div className="flex grow flex-col bg-white">
      <header className="bg-ink text-sm text-white">
        <nav aria-label="Painel" className="shell flex flex-wrap gap-x-6 py-1">
          {SECTIONS.map(([href, label]) => (
            <Link key={href} href={href} className="inline-flex min-h-11 items-center font-bold last:ml-auto hover:text-pink">
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="shell grow py-6">{children}</main>
    </div>
  );
}
