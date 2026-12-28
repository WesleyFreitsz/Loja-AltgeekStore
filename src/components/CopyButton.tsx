"use client";

import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Copiar código Pix");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Código copiado");
    } catch {
      setLabel("Selecione o código e copie");
    }
  }

  return (
    <button type="button" onClick={copy} className="btn btn-quiet">
      <span aria-live="polite">{label}</span>
    </button>
  );
}
