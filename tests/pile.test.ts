import { expect, it } from "vitest";
import { dropPose, hopHeight } from "@/pile/motion";
import { traceOutline } from "@/pile/outline";
import { fitDistance } from "@/pile/scene";

it("contorna a figura inteira com a borda branca em volta", () => {
  const size = 64;
  const alpha = Array.from({ length: size * size }, (_, index) => {
    const [x, y] = [index % size, Math.floor(index / size)];
    return x >= 16 && x < 48 && y >= 8 && y < 56 ? 255 : 0;
  });
  const outline = traceOutline(alpha, size, 2);
  const xs = outline.map(([x]) => x * size);
  const ys = outline.map(([, y]) => y * size);
  expect(Math.min(...xs)).toBeCloseTo(14.5, 0);
  expect(Math.max(...xs)).toBeCloseTo(49.5, 0);
  expect(Math.min(...ys)).toBeCloseTo(6.5, 0);
  expect(Math.max(...ys)).toBeCloseTo(57.5, 0);
});

it("recusa arte vazia para a página cair na pilha sem 3D", () => {
  expect(() => traceOutline(new Uint8Array(64 * 64), 64, 2)).toThrow();
});

it.each(["sticker", "solid"] as const)("a peça %s nunca afunda na cartela e termina parada", (kind) => {
  for (let age = 0; age < 3; age += 0.02) expect(dropPose(kind, age).y).toBeGreaterThanOrEqual(0);
  expect(dropPose(kind, 3)).toEqual({ y: 0, sway: 0, tilt: 0, spin: 0, moving: false });
});

it("no tranco, a camada de cima sempre pula mais que a de baixo", () => {
  expect(hopHeight(4, 1, 0.2)).toBeGreaterThan(hopHeight(3, 1, 0.2));
  expect(hopHeight(4, 1, 0.6)).toBe(0);
});

it("a câmera recua quando o quadro fica mais estreito", () => {
  expect(fitDistance(0.8, 26)).toBeGreaterThan(fitDistance(1.6, 26));
});
