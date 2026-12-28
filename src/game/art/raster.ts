/** Tiny drawing kit. Every picture in the game is made here, pixel by pixel. */
export const INK = "#2b1b3a";
export type Img = HTMLCanvasElement;
export type Rect = (x: number, y: number, w: number, h: number, colour: string) => void;
export type Oval = (cx: number, cy: number, rx: number, ry: number, colour: string) => void;
export interface Pen { g: CanvasRenderingContext2D; r: Rect; o: Oval; w: number; h: number }

export function make(w: number, h: number, draw: (pen: Pen) => void): Img {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  const r: Rect = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const o: Oval = (cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) { const half = Math.round(rx * Math.sqrt(1 - (y * y) / ((ry + 0.35) * (ry + 0.35)))); r(cx - half, cy + y, half * 2 + 1, 1, col); } };
  draw({ g, r, o, w, h });
  return c;
}
/** Adds a one-pixel dark outline, which gives everything the same look. */
export function outlined(src: Img, col = INK): Img {
  return make(src.width + 2, src.height + 2, ({ g, r }) => {
    const d = src.getContext("2d")!.getImageData(0, 0, src.width, src.height).data;
    const on = (x: number, y: number) => x >= 0 && y >= 0 && x < src.width && y < src.height && d[(y * src.width + x) * 4 + 3] > 0;
    for (let y = -1; y <= src.height; y++) for (let x = -1; x <= src.width; x++)
      if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) r(x + 1, y + 1, 1, 1, col);
    g.drawImage(src, 1, 1);
  });
}
export function shade(hex: string, by = -28): string {
  const n = parseInt(hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join("") : hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, v + by));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
export const flip = (src: Img): Img => make(src.width, src.height, ({ g, w }) => { g.translate(w, 0); g.scale(-1, 1); g.drawImage(src, 0, 0); });
let seed = 7;
/** Repeatable randomness, so the city looks the same for everyone. */
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
