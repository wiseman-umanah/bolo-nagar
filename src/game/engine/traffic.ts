import { sounds } from "@/lib/voice";
import { useGame } from "@/store/game";
import * as V from "../art/vehicles";
import { randomLook, sheetFor } from "../art/people";
import { ROAD, T } from "../world/map";
import { type Car, camera, cars, cow, crowd, facing, parked, player, trip } from "./sim";

/** Loops around city blocks. India drives on the left, so clockwise loops use the outer lane. */
function loop(x1: number, y1: number, x2: number, y2: number, clockwise: boolean): [number, number][] {
  const d = clockwise ? 16 : -16, [l, t, r, b] = [(x1 + 2) * T - d, (y1 + 2) * T - d, (x2 + 2) * T + d, (y2 + 2) * T + d];
  return clockwise ? [[l, t], [r, t], [r, b], [l, b]] : [[l, t], [l, b], [r, b], [r, t]];
}
const { north: n, south: s, west: w, east: e, farWest: fw, farEast: fe } = ROAD;
const LOOPS = [loop(w, n, e, s, true), loop(w, n, e, s, false), loop(fw, n, w, s, true), loop(fw, n, w, s, false), loop(e, n, fe, s, true), loop(e, n, fe, s, false), loop(fw, n, fe, s, true), loop(fw, n, fe, s, false)];

const PAINT = ["#fff4dc", "#d9245f", "#35508c", "#ffc629", "#2f8f83", "#8a3fa0"].map(V.car);
const SCOOTERS = ["#e4483f", "#5bb0c9", "#6fae5a", "#f28a2e"].map((c) => V.scooter(c, sheetFor(randomLook(Math.random))));

for (const route of LOOPS) for (let i = 0; i < 4; i++) {
  const leg = i % 4, [ax, ay] = route[leg], [bx, by] = route[(leg + 1) % 4], p = 0.15 + Math.random() * 0.7, k = Math.random();
  const [art, big, top] = k < 0.38 ? [PAINT[Math.floor(Math.random() * PAINT.length)], false, 78] : k < 0.62 ? [V.auto, false, 62] : k < 0.85 ? [SCOOTERS[Math.floor(Math.random() * SCOOTERS.length)], false, 88] : [V.truck, true, 52];
  cars.push({ x: ax + (bx - ax) * p, y: ay + (by - ay) * p, dir: facing(ax, ay, bx, by), art: art as Car["art"], route, leg, speed: 0, top: (top as number) + Math.random() * 14, stuck: 0, big: big as boolean });
}

const AHEAD = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const;
function blocked(c: Car): boolean {
  const [dx, dy] = AHEAD[c.dir], reach = c.big ? 58 : 44;
  const inWay = (x: number, y: number, side = 13) => { const along = (x - c.x) * dx + (y - c.y) * dy, across = Math.abs((x - c.x) * dy) + Math.abs((y - c.y) * dx); return along > 4 && along < reach && across < side; };
  if (inWay(player.x, player.y - 4) || (cow.blocking && inWay(cow.x, cow.y)) || (trip.active && inWay(trip.x, trip.y))) return true;
  return crowd.some((p) => inWay(p.x, p.y)) || parked.some((p) => inWay(p.x, p.y)) || cars.some((o) => o !== c && inWay(o.x, o.y, 15) && (c.stuck < 2.5 || o.dir === c.dir));
}
export function updateTraffic(dt: number) {
  for (const c of cars) {
    const stop = blocked(c); if (stop) c.stuck += dt; else c.stuck = 0;
    // after a long wait, creep forward so junctions never lock up
    const goal = stop && c.stuck < 7 ? 0 : stop ? 14 : c.top; c.speed += Math.max(-220 * dt, Math.min(70 * dt, goal - c.speed));
    if (stop && c.stuck > 1.6 && c.stuck - dt <= 1.6 && Math.hypot(player.x - c.x, player.y - c.y) < 60 && !useGame.getState().talking && !useGame.getState().dialog) sounds.horn();
    const [tx, ty] = c.route[(c.leg + 1) % 4], d = Math.hypot(tx - c.x, ty - c.y), step = c.speed * dt;
    if (d <= step) { c.x = tx; c.y = ty; c.leg = (c.leg + 1) % 4; const [nx, ny] = c.route[(c.leg + 1) % 4]; c.dir = facing(tx, ty, nx, ny); }
    else { c.x += ((tx - c.x) / d) * step; c.y += ((ty - c.y) / d) * step; }
  }
}
export const inView = (x: number, y: number, pad = 60) => x > camera.x - pad && y > camera.y - pad && x < camera.x + innerWidth * devicePixelRatio / camera.zoom + pad && y < camera.y + innerHeight * devicePixelRatio / camera.zoom + pad;
