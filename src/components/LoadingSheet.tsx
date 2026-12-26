import type { CSSProperties } from "react";

const MARKS = [
  ["tile-big", "moletom-robo"],
  ["tile-small", "camiseta-coracao"],
  ["tile-small", "bone-estrela"],
  ["tile-wide", "ecobag-espada"],
];

export default function LoadingSheet() {
  return (
    <div className="shell py-10" role="status">
      <span className="sr-only">Carregando</span>
      <div className="sheet" aria-hidden="true">
        <div className="sheet-head">
          <span className="hang-hole ml-auto" />
        </div>
        <div className="sheet-grid waiting">
          {MARKS.map(([tile, art]) => (
            <div key={art} className={`tile ${tile}`}>
              <div className="tile-link">
                <span className="sticker-area">
                  <span className="sticker" style={{ "--art": `url("/products/${art}.svg")` } as CSSProperties}>
                    <span className="sticker-mark" />
                  </span>
                </span>
                <span className="press-mark h-8 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
