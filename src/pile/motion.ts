import type { Piece } from "./models";

const DROP_HEIGHT = 11;
const FALL_SECONDS = { sticker: 1.15, solid: 0.95 };
const BOUNCE_SECONDS = 0.34;
const BOUNCE_HEIGHT = 0.42;
const HOP_SECONDS = 0.5;

export interface Pose {
  y: number;
  sway: number;
  tilt: number;
  spin: number;
  moving: boolean;
}

const REST: Pose = { y: 0, sway: 0, tilt: 0, spin: 0, moving: false };

export function dropPose(kind: Piece["kind"], age: number): Pose {
  if (age < 0) return { ...REST, y: DROP_HEIGHT, moving: true };
  const fall = age / FALL_SECONDS[kind];
  if (fall < 1) {
    const left = 1 - fall;
    if (kind === "solid") return { y: DROP_HEIGHT * (1 - fall * fall), sway: 0, tilt: left * 1.5, spin: left * 2.4, moving: true };
    return { y: DROP_HEIGHT * (1 - fall ** 1.7), sway: Math.sin(fall * 9) * left * 0.55, tilt: Math.sin(fall * 9 + 0.6) * left * 0.8, spin: left * 1.1, moving: true };
  }
  const bounce = (age - FALL_SECONDS[kind]) / BOUNCE_SECONDS;
  if (kind === "sticker" || bounce >= 1) return REST;
  return { y: BOUNCE_HEIGHT * 4 * bounce * (1 - bounce), sway: 0, tilt: 0, spin: 0, moving: true };
}

export function hopHeight(layer: number, distance: number, age: number): number {
  const jump = age / HOP_SECONDS;
  if (jump <= 0 || jump >= 1) return 0;
  return (0.1 + layer * 0.09) * Math.max(0, 1 - distance / 7) * 4 * jump * (1 - jump);
}
