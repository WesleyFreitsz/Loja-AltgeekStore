import Image from "next/image";
import type { ReactNode } from "react";

const PEEKING = 5;
const LEAN = [-9, 5, -3, 8, -6];

function Rope({ className, color }: { className: string; color: string }) {
  return (
    <svg viewBox="0 0 240 130" className={`bag-rope ${className}`} fill="none" strokeLinecap="round">
      <path d="M22 122C22 6 218 6 218 122" stroke="#2c0051" strokeOpacity=".28" strokeWidth="9" transform="translate(4 5)" />
      <path d="M22 122C22 6 218 6 218 122" stroke={color} strokeWidth="9" />
      <path d="M22 122C22 6 218 6 218 122" stroke="#fff" strokeOpacity=".4" strokeWidth="2.5" strokeDasharray="5 8" transform="translate(-1 -1)" />
      <circle cx="22" cy="122" r="6" fill="#d9b45a" />
      <circle cx="218" cy="122" r="6" fill="#d9b45a" />
    </svg>
  );
}

export function OpenBag({ images, children }: { images: string[]; children: ReactNode }) {
  return (
    <div className="bag">
      <div className="bag-mouth" aria-hidden="true">
        <Rope className="bag-rope-back" color="#56158f" />
        <div className="bag-inside" />
        <div className="bag-stickers">
          {images.slice(0, PEEKING).map((image, index) => (
            <Image key={index} src={image} alt="" width={160} height={160} className="die-cut" style={{ rotate: `${LEAN[index]}deg` }} />
          ))}
        </div>
        <Rope className="bag-rope-front" color="#7a2bc4" />
      </div>
      <div className="bag-front">{children}</div>
    </div>
  );
}
