import { SHOUTS } from "@/data/street";
import { line as inTown } from "@/lib/lingo";
import { sounds } from "@/lib/voice";
import { useGame } from "@/store/game";
import { cars, crowd, facing, groundAt, isSolid, parked, player, trail } from "./sim";
import { stopTaxi } from "./taxi";

const SPEED = { scooter: 205, auto: 170 };
const clear = (x: number, y: number) => [[-7, -5], [7, -5], [-7, 2], [7, 2]].every(([a, b]) => !isSolid(x + a, y + b));

export function getIn(index: number) {
  const v = parked[index]; if (!v) return;
  parked.splice(index, 1); Object.assign(player, { x: v.x, y: v.y, dir: v.dir, vx: 0, vy: 0, route: [], then: null, moving: false });
  useGame.getState().set({ vehicle: v.kind }); sounds.blip();
}
export function getOut() {
  const g = useGame.getState(); if (!g.vehicle) return;
  parked.push({ kind: g.vehicle, x: player.x, y: player.y, dir: player.dir }); if (g.taxi) stopTaxi();
  for (const [dx, dy] of [[0, 16], [20, 0], [-20, 0], [0, -16]]) if (!isSolid(player.x + dx, player.y + dy) && !isSolid(player.x + dx, player.y + dy - 4)) { player.x += dx; player.y += dy; break; }
  player.vx = player.vy = 0; trail.length = 0; g.set({ vehicle: null });
}

let lastBump = 0;
export function drive(dt: number, ix: number, iy: number) {
  const g = useGame.getState(), kind = g.vehicle!, surface = groundAt(player.x, player.y), smooth = surface === "road" || surface === "stone" || surface === "path" || surface === "bridge";
  const top = SPEED[kind] * (smooth ? 1 : 0.62) * (g.raining ? 0.88 : 1), grip = 1 - Math.exp(-dt * (g.raining ? 2.6 : 4.2));
  player.vx += (ix * top - player.vx) * grip; player.vy += (iy * top - player.vy) * grip;
  const speed = Math.hypot(player.vx, player.vy); player.moving = speed > 8; if (speed > 14) player.dir = facing(0, 0, player.vx, player.vy); player.t += dt;
  const nx = player.x + player.vx * dt, ny = player.y + player.vy * dt;
  const hits = (x: number, y: number) => cars.some((c) => Math.abs(c.x - x) < (c.big ? 24 : 19) && Math.abs(c.y - y) < (c.big ? 20 : 15) && Math.hypot(c.x - x, c.y - y) < Math.hypot(c.x - player.x, c.y - player.y));
  if (clear(nx, player.y) && !hits(nx, player.y)) player.x = nx; else { if (Math.abs(player.vx) > 90) thud(); player.vx *= -0.25; }
  if (clear(player.x, ny) && !hits(player.x, ny)) player.y = ny; else { if (Math.abs(player.vy) > 90) thud(); player.vy *= -0.25; }
  // people always jump clear, then tell you what they think
  if (speed > 65) for (const p of crowd) {
    if (p.jump > 0 || p.passenger || Math.hypot(p.x - player.x, p.y - player.y) > 17) continue;
    const side = Math.sign(player.vx * (p.y - player.y) - player.vy * (p.x - player.x)) || 1, line = inTown(SHOUTS[Math.floor(Math.random() * SHOUTS.length)]);
    p.jumpX = (-player.vy / speed) * side * 95; p.jumpY = (player.vx / speed) * side * 95; p.jump = 0.4; p.bubble = { text: line[0], sub: line[2], until: performance.now() + 2600 };
    if (performance.now() - lastBump > 1200) { lastBump = performance.now(); sounds.lose(); g.set({ stars: Math.min(5, useGame.getState().stars + 1) }); }
  }
}
let lastThud = 0;
function thud() { if (performance.now() - lastThud < 500) return; lastThud = performance.now(); sounds.lose(); }
