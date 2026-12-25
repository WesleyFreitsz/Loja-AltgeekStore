import Image from "next/image";
import type { CSSProperties } from "react";

interface StickerProps {
  src: string;
  alt: string;
  tilt?: number;
  priority?: boolean;
}

export function Sticker({ src, alt, tilt = 0, priority }: StickerProps) {
  const style: CSSProperties & { "--art": string } = { "--art": `url("${src}")`, rotate: `${tilt}deg` };
  return (
    <div className="sticker-area">
      <div className="sticker" style={style}>
        <Image src={src} alt={alt} width={432} height={432} preload={priority} />
      </div>
    </div>
  );
}
