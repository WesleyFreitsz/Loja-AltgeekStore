"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import type { Pile } from "@/pile/scene";

const STILL_PLACES: [size: number, left: number, top: number, turn: number][] = [
  [30, 8, 14, -12],
  [30, 60, 16, 11],
  [26, 38, 4, 3],
  [27, 62, 54, -9],
  [28, 6, 54, 9],
  [24, 40, 62, -4],
];

interface HeroPileProps {
  art: string;
  products: string[];
  tone: string;
  children: ReactNode;
}

export function HeroPile({ art, products, tone, children }: HeroPileProps) {
  const host = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pile = useRef<Pile | null>(null);
  const sources = [art, ...products].join("|");

  useEffect(() => {
    const [section, place, surface] = [host.current, stage.current, canvas.current];
    if (!section || !place || !surface) return;
    const mounted = new AbortController();
    const { signal } = mounted;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fail = () => {
      if (!signal.aborted) section.dataset.scene = "failed";
    };

    import("@/pile/scene")
      .then(({ createPile }) => createPile(surface, sources.split("|"), still))
      .then((ready) => {
        if (signal.aborted) return ready.dispose();
        pile.current = ready;
        const resizing = new ResizeObserver(() => {
          const outer = section.getBoundingClientRect();
          const inner = place.getBoundingClientRect();
          ready.frame(outer.width, outer.height, { width: inner.width, height: inner.height, left: inner.left - outer.left, top: inner.top - outer.top });
        });
        resizing.observe(section);
        const watching = new IntersectionObserver(([entry]) => ready.show(entry.isIntersecting));
        watching.observe(section);
        section.addEventListener(
          "pointermove",
          ({ clientX, clientY }) => ready.point(clientX / innerWidth - 0.5, clientY / innerHeight - 0.5),
          { signal, passive: true },
        );
        surface.addEventListener("webglcontextlost", fail, { signal });
        signal.addEventListener("abort", () => {
          resizing.disconnect();
          watching.disconnect();
          ready.dispose();
          pile.current = null;
        });
        section.dataset.scene = "ready";
      })
      .catch(fail);
    return () => mounted.abort();
  }, [sources]);

  function slapTable({ clientX, clientY, currentTarget }: MouseEvent<HTMLElement>) {
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    pile.current?.slap((clientX - left) / width, (clientY - top) / height);
  }

  return (
    <section ref={host} className="hero" style={{ "--tone": tone } as CSSProperties} onClick={slapTable}>
      <canvas ref={canvas} className="hero-canvas" aria-hidden="true" />
      <div className="shell hero-grid">
        <div className="hero-copy">{children}</div>
        <div ref={stage} className="hero-stage" aria-hidden="true">
          <div className="hero-still">
            <div className="sheet" />
            {products.slice(0, STILL_PLACES.length).map((src, index) => {
              const [size, left, top, turn] = STILL_PLACES[index];
              return (
                <Image
                  key={src}
                  src={src}
                  alt=""
                  width={216}
                  height={216}
                  className="die-cut"
                  style={{ width: `${size}%`, left: `${left}%`, top: `${top}%`, rotate: `${turn}deg` }}
                />
              );
            })}
            <Image src={art} alt="" width={420} height={280} className="die-cut" style={{ width: "52%", left: "24%", top: "26%", rotate: "3deg" }} />
          </div>
        </div>
      </div>
    </section>
  );
}
