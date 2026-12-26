const PEEL_MS = 380;
const FLIGHT_MS = 820;
const LANDING_SIZE = 34;

const center = ({ left, top, width, height }: DOMRect) => ({ x: left + width / 2, y: top + height / 2 });

export async function peelToBag(sticker: HTMLElement, bag: HTMLElement): Promise<void> {
  sticker.dataset.peel = "loose";
  await new Promise((resolve) => setTimeout(resolve, PEEL_MS));

  const from = center(sticker.getBoundingClientRect());
  const to = center(bag.getBoundingClientRect());
  const size = sticker.offsetWidth;
  const flight = document.createElement("div");
  const rise = document.createElement("div");
  const copy = sticker.cloneNode(true) as HTMLElement;
  copy.querySelector(".sticker-mark")?.remove();
  flight.className = "flight";
  flight.ariaHidden = "true";
  Object.assign(flight.style, { left: `${from.x - size / 2}px`, top: `${from.y - size / 2}px`, width: `${size}px` });
  rise.append(copy);
  flight.append(rise);
  document.body.append(flight);
  sticker.dataset.peel = "gone";
  copy.getBoundingClientRect();
  delete copy.dataset.peel;

  const [across, down] = [to.x - from.x, to.y - from.y];
  flight.animate([{ transform: "none" }, { transform: `translateX(${across}px)` }], { duration: FLIGHT_MS, easing: "cubic-bezier(0.5, 0, 0.3, 1)", fill: "forwards" });
  const landing = rise.animate(
    [
      { transform: "none", easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      { transform: `translateY(${Math.min(0, down) * 0.12 - 36}px) scale(1.05) rotate(-7deg)`, offset: 0.3, easing: "cubic-bezier(0.5, 0, 0.4, 1)" },
      { transform: `translateY(${down}px) scale(${LANDING_SIZE / size}) rotate(16deg)`, opacity: 1, offset: 0.94 },
      { transform: `translateY(${down + 8}px) scale(${LANDING_SIZE / size / 1.4}) rotate(16deg)`, opacity: 0 },
    ],
    { duration: FLIGHT_MS, fill: "forwards" },
  );
  landing.onfinish = () => {
    flight.remove();
    bag.animate([{ transform: "none" }, { transform: "translateY(3px) scale(1.1, 0.9)" }, { transform: "translateY(-2px) scale(0.97, 1.05)" }, { transform: "none" }], {
      duration: 420,
      easing: "cubic-bezier(0.16, 1, 0.3, 1)",
    });
  };
}
