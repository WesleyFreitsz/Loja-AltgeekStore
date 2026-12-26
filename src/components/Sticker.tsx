import Image from "next/image";
import type { CSSProperties } from "react";

interface StickerProps {
  src: string;
  alt: string;
  tilt?: number;
  priority?: boolean;
  holographic?: boolean;
  peeled?: boolean;
}

export function Sticker({ src, alt, tilt = 0, priority, holographic, peeled }: StickerProps) {
  const style: CSSProperties & { "--art": string } = { "--art": `url("${src}")`, rotate: `${tilt}deg` };
  return (
    <span className="sticker-area">
      <span className="sticker" style={style} data-light={holographic || undefined}>
        <span className="sticker-mark">{peeled && <Image src={src} alt={alt} width={432} height={432} className="sticker-ghost" />}</span>
        {!peeled && (
          <span className="sticker-lift">
            <span className="sticker-fold">
              <span className="sticker-front">
                <Image src={src} alt={alt} width={432} height={432} preload={priority} />
                {holographic && <span className="sticker-holo" />}
                {holographic && <span className="sticker-holo" />}
                <span className="sticker-gloss" />
              </span>
              <span className="sticker-back" />
            </span>
          </span>
        )}
      </span>
    </span>
  );
}
