"use client";

import { useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { addToCartAction } from "@/actions/cart";
import { ActionForm } from "./ActionForm";
import { peelToBag } from "./peel-to-bag";

const productSticker = () => document.querySelector<HTMLElement>("[data-product-sticker] .sticker");

function ReturnStickerWhenDone() {
  const { pending } = useFormStatus();
  useEffect(() => {
    if (!pending) productSticker()?.removeAttribute("data-peel");
  }, [pending]);
  return null;
}

export function BagForm({ className, children }: { className?: string; children: ReactNode }) {
  const stage = useRef<"idle" | "peeling" | "peeled">("idle");

  async function peelFirst(event: FormEvent<HTMLFormElement>) {
    if (stage.current === "peeled") return;
    const sticker = productSticker();
    const bag = document.querySelector<HTMLElement>("[data-bag]");
    if (!sticker || !bag || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    if (stage.current === "peeling") return;
    const form = event.currentTarget;
    stage.current = "peeling";
    await peelToBag(sticker, bag);
    stage.current = "peeled";
    form.requestSubmit();
    stage.current = "idle";
  }

  return (
    <ActionForm action={addToCartAction} onSubmit={peelFirst} className={className}>
      {children}
      <ReturnStickerWhenDone />
    </ActionForm>
  );
}
