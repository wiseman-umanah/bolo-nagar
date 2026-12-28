import { sheet, type Sheet } from "@/game/art/people";
import { INK } from "@/game/art/raster";
import * as A from "@/game/art/scenery";
/* The little stage at the top of each mini-game: 240 x 84 pixels. */
type G = CanvasRenderingContext2D;
const box = (g: G, x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
/** ball: 0 to 1 on its way to you. hit: 0 to 1 flying away. */
export function pitch(g: G, me: Sheet, ball: number, hit = 0) {
  box(g, 0, 0, 240, 84, "#8ecae6"); box(g, 0, 22, 240, 62, "#83b653"); for (let i = 0; i < 7; i++) g.drawImage(A.tree(i % 2 === 1), i * 38 - 10, -14);
  box(g, 20, 46, 200, 26, "#dcaa6b"); box(g, 20, 46, 200, 1, "#ebc084"); for (const x of [34, 204]) for (let i = 0; i < 3; i++) box(g, x + i * 3, 38, 1, 16, "#fff8ea");
  g.drawImage(sheet("pinky").left[ball < 0.12 ? 1 : 0], 190, 34); g.drawImage(me.right[0], 44, 34);
  g.save(); g.translate(60, 52); g.rotate(hit ? -1.5 : 0.5); box(g, -1, 0, 4, 15, INK); box(g, 0, 0, 2, 14, "#f3dcbf"); g.restore();
  g.drawImage(A.ball, Math.round(hit ? 64 + hit * 190 : 188 - ball * 126), Math.round(hit ? 48 - Math.sin(hit * 2.4) * 46 : 48 - Math.abs(Math.sin(ball * 7)) * 9));
}
const chaiStall = A.stall("chai");
export function stallScene(g: G, who?: string, mood?: "good" | "bad") {
  box(g, 0, 0, 240, 84, "#8ecae6"); box(g, 0, 44, 240, 40, "#d8c3a8"); for (let y = 52; y < 84; y += 8) box(g, 0, y, 240, 1, "#c3ab8d");
  g.drawImage(chaiStall, 88, 14); g.drawImage(sheet("raju").down[0], 152, 38); if (!who) return; g.drawImage(sheet(who).right[0], 62, 44);
  if (mood === "good") { box(g, 66, 34, 3, 3, "#d9245f"); box(g, 71, 34, 3, 3, "#d9245f"); box(g, 66, 36, 8, 3, "#d9245f"); box(g, 68, 39, 4, 2, "#d9245f"); } if (mood === "bad") { box(g, 69, 32, 2, 6, "#d9245f"); box(g, 69, 40, 2, 2, "#d9245f"); }
}
export function templeScene(g: G, me: Sheet) { box(g, 0, 0, 240, 84, "#f3c55b"); box(g, 0, 66, 240, 18, "#83b653"); g.drawImage(A.temple, 64, -44); g.drawImage(A.bench, 180, 62); g.drawImage(sheet("dada").down[0], 186, 42); g.drawImage(me.right[0], 34, 52); }
