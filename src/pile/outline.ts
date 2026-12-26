export type Point = [x: number, y: number];

const RING: Point[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const OPAQUE = 110;
const SMOOTH_REACH = 3;
const KEEP_EVERY = 3;

export function traceOutline(alpha: ArrayLike<number>, size: number, border: number): Point[] {
  const solid = (x: number, y: number) => {
    for (let dy = -border; dy <= border; dy++) {
      for (let dx = -border; dx <= border; dx++) {
        const [px, py] = [x + dx, y + dy];
        if (dx * dx + dy * dy > border * border || px < 0 || py < 0 || px >= size || py >= size) continue;
        if (alpha[py * size + px] > OPAQUE) return true;
      }
    }
    return false;
  };

  const start: Point = [0, size >> 1];
  while (start[0] < size && !solid(...start)) start[0]++;
  if (start[0] === size) throw new Error("A arte não tem nada opaco na linha do meio.");

  const chain: Point[] = [];
  let [x, y] = start;
  let cameFrom = 4;
  do {
    chain.push([x, y]);
    let turn = cameFrom;
    do turn = (turn + 1) % 8;
    while (turn !== cameFrom && !solid(x + RING[turn][0], y + RING[turn][1]));
    x += RING[turn][0];
    y += RING[turn][1];
    cameFrom = (turn + (turn % 2 ? 5 : 6)) % 8;
  } while ((x !== start[0] || y !== start[1]) && chain.length < size * size);

  const window = SMOOTH_REACH * 2 + 1;
  return chain
    .filter((_, index) => index % KEEP_EVERY === 0)
    .map((_, kept) => {
      const sum = [0, 0];
      for (let offset = -SMOOTH_REACH; offset <= SMOOTH_REACH; offset++) {
        const [px, py] = chain[(kept * KEEP_EVERY + offset + chain.length) % chain.length];
        sum[0] += px;
        sum[1] += py;
      }
      return [(sum[0] / window + 0.5) / size, 1 - (sum[1] / window + 0.5) / size];
    });
}
