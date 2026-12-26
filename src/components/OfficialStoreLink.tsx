import type { ReactNode } from "react";
import { OFFICIAL_STORE } from "@/lib/official-store";
import { NewTabIcon } from "./icons";

export function OfficialStoreLink({ href = OFFICIAL_STORE, className, children }: { href?: string; className: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={className}>
      {children}
      <NewTabIcon className="size-5" />
      <span className="sr-only">(abre em nova aba)</span>
    </a>
  );
}
