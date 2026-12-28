import { ROWS, W, solid } from "./map";

/** Shortest walk from one tile to the first tile that satisfies `goal`. */
export function findPath(fromX: number, fromY: number, goal: (x: number, y: number) => boolean, limit = W * ROWS): [number, number][] | null {
  const came = new Int32Array(W * ROWS).fill(-2), queue = [fromY * W + fromX]; came[queue[0]] = -1;
  for (let head = 0; head < queue.length && head < limit; head++) {
    const k = queue[head], x = k % W, y = (k - x) / W;
    if (goal(x, y)) { const out: [number, number][] = []; for (let c = k; c !== -1; c = came[c]) out.push([c % W, Math.floor(c / W)]); return out.reverse().slice(1); }
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const nx = x + dx, ny = y + dy, n = ny * W + nx; if (solid[ny]?.[nx] === 0 && came[n] === -2) { came[n] = k; queue.push(n); } }
  }
  return null;
}
