import Image from "next/image";
import type { CSSProperties } from "react";

interface StickerProps {
  src: string;
  alt: string;
  tilt?: number;
  priority?: boolean;
  holographic?: boolean;
  peeled?: boolean;
  print?: string;
}

export function Sticker({ src, alt, tilt = 0, priority, holographic, peeled, print }: StickerProps) {
  const style: CSSProperties & { "--art": string } = { "--art": `url("${src}")`, rotate: `${tilt}deg` };
  return (
    <span className="sticker-area">
      <span className="sticker" style={style} data-light={holographic || undefined}>
        <span className="sticker-mark">{peeled && <Image src={src} alt={alt} width={432} height={432} unoptimized className="sticker-ghost" />}</span>
        {!peeled && (
          <span className="sticker-lift">
            <span className="sticker-fold">
              <span className="sticker-front">
                <Image src={src} alt={alt} width={432} height={432} unoptimized preload={priority} />
                {holographic && <span className="sticker-holo" />}
                {holographic && <span className="sticker-holo" />}
                {holographic && <span className="sticker-holo sticker-streaks" />}
                <span className="sticker-gloss" />
              </span>
              <span className="sticker-back" />
            </span>
          </span>
        )}
        {print && !peeled && <Image src={print} alt="" width={160} height={160} className="sticker-print" />}
      </span>
    </span>
  );
}
