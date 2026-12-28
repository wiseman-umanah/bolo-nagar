import { CAUGHT } from "@/data/street";
import { sounds } from "@/lib/voice";
import { useGame } from "@/store/game";
import { openTalk } from "@/store/talk";
import { T, H, W, solid } from "../world/map";
import { findPath } from "../world/path";
import { chaser, distance, facing, player } from "./sim";

let calm = 0, wait = 0;
/** Bump into people and Inspector Yadav comes after you on his scooter. Lose him, or talk your way out. */
export function updatePolice(dt: number) {
  const g = useGame.getState(); if (!g.stars) return;
  if (!chaser.active) {
    if ((wait += dt) < 1.6) return; wait = 0;
    const px = Math.floor(player.x / T), py = Math.floor(player.y / T), options: [number, number][] = [];
    for (let i = 0; i < 80; i++) { const a = Math.random() * 7, x = Math.round(px + Math.cos(a) * 20), y = Math.round(py + Math.sin(a) * 15); if (x > 1 && y > 8 && x < W - 1 && y < H - 1 && solid[y][x] === 0) options.push([x, y]); }
    const start = options.find(([x, y]) => findPath(x, y, (a, b) => a === px && b === py, 2600)); if (!start) return;
    Object.assign(chaser, { active: true, x: start[0] * T + 8, y: start[1] * T + 10, route: [], think: 0, siren: 0, away: 0 }); calm = 0; g.set({ chased: true }); g.notify("Inspector Yadav is after you!"); return;
  }
  if ((chaser.siren -= dt) < 0) { chaser.siren = 1.5; sounds.siren(); }
  if ((chaser.think -= dt) < 0) { chaser.think = 0.5; const px = Math.floor(player.x / T), py = Math.floor(player.y / T); const r = findPath(Math.floor(chaser.x / T), Math.floor(chaser.y / T), (x, y) => Math.abs(x - px) + Math.abs(y - py) <= 1, 5200); if (r) chaser.route = r.map(([x, y]) => [x * T + 8, y * T + 10]); }
  let left = (148 + g.stars * 9) * dt;
  while (left > 0 && chaser.route.length) { const [x, y] = chaser.route[0], d = Math.hypot(x - chaser.x, y - chaser.y); if (d > 2) chaser.dir = facing(chaser.x, chaser.y, x, y); if (d <= left) { chaser.x = x; chaser.y = y; chaser.route.shift(); left -= d; } else { chaser.x += ((x - chaser.x) / d) * left; chaser.y += ((y - chaser.y) / d) * left; left = 0; } }
  const d = distance(chaser, player);
  if (d < 28) { player.vx = player.vy = 0; player.route = []; openTalk("yadav", CAUGHT[Math.floor(Math.random() * CAUGHT.length)], true); return; }
  chaser.away = d > 230 ? chaser.away + dt : 0; calm += dt;
  if (chaser.away > 5 || calm > 45) { clearStars(); g.notify("You lost him. For now"); }
}
export function clearStars() { chaser.active = false; wait = 0; useGame.getState().set({ stars: 0, chased: false }); }
