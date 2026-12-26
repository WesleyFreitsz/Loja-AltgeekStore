"use client";

import { useEffect } from "react";

const TILT_RANGE_DEGREES = 60;
const READING_ANGLE_DEGREES = 45;

function aim(sticker: HTMLElement, x: number, y: number) {
  sticker.style.setProperty("--light-x", Math.max(-0.5, Math.min(0.5, x)).toFixed(3));
  sticker.style.setProperty("--light-y", Math.max(-0.5, Math.min(0.5, y)).toFixed(3));
}

export function HoloLight() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const listeners = new AbortController();
    const { signal } = listeners;

    addEventListener(
      "pointermove",
      ({ target, pointerType, clientX, clientY }) => {
        if (pointerType === "touch" || !(target instanceof Element)) return;
        const sticker = target.closest(".peels")?.querySelector<HTMLElement>("[data-light]");
        if (!sticker) return;
        const { left, top, width, height } = sticker.getBoundingClientRect();
        aim(sticker, (clientX - left) / width - 0.5, (clientY - top) / height - 0.5);
      },
      { signal, passive: true },
    );
    addEventListener(
      "deviceorientation",
      ({ beta, gamma }) => {
        if (beta === null || gamma === null) return;
        for (const sticker of document.querySelectorAll<HTMLElement>("[data-light]")) {
          aim(sticker, gamma / TILT_RANGE_DEGREES, (beta - READING_ANGLE_DEGREES) / TILT_RANGE_DEGREES);
        }
      },
      { signal },
    );
    return () => listeners.abort();
  }, []);
  return null;
}
