"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SECTIONS = [
  ["/admin", "Pedidos"],
  ["/admin/produtos", "Produtos"],
  ["/admin/cupons", "Cupons"],
  ["/admin/banners", "Banners"],
  ["/admin/mensagens", "Mensagens"],
];

export function AdminNav() {
  const path = usePathname();
  const current = SECTIONS.findLast(([href]) => path.startsWith(href))?.[0];
  return (
    <nav aria-label="Painel" className="flex flex-wrap gap-3">
      {SECTIONS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={href === current ? "page" : undefined} className="btn btn-quiet btn-small">
          {label}
        </Link>
      ))}
    </nav>
  );
}
