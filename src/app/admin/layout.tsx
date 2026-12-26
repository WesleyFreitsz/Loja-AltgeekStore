import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdminNav } from "@/components/AdminNav";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: { default: "Painel", template: "%s | Painel" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="border-b border-line bg-white shadow-[0_3px_0_#e2d6ef]">
        <div className="shell flex flex-wrap items-center gap-x-8 gap-y-3 py-3.5">
          <Link href="/admin" className="logo mr-0">
            AltGeekStore
          </Link>
          <AdminNav />
          <Link href="/" className="btn btn-purple btn-small lg:ml-auto">
            Ver a loja
          </Link>
        </div>
      </header>
      <main className="shell grow py-7">{children}</main>
      <footer className="shell py-6 text-sm text-muted">Projeto de portfólio, sem fins comerciais.</footer>
    </>
  );
}
