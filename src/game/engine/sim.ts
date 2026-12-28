import { PEOPLE } from "@/data/people";
import { LOOKS, randomLook, sheet, sheetFor, type Dir, type Look, type Sheet } from "../art/people";
import type { VehicleArt } from "../art/vehicles";
import { H, T, TOWN, W, ground, solid } from "../world/map";
import { useGame, type VehicleName } from "@/store/game";

/** Everything that moves. Plain objects, changed in place 60 times a second. */
export interface Walker { x: number; y: number; dir: Dir; t: number; moving: boolean }
export interface Npc extends Walker { id: string; name: string; sheet: Sheet | null }
export interface Pedestrian extends Walker { look: Look; sheet: Sheet; wait: number; jumpX: number; jumpY: number; jump: number; bubble: { text: string; sub: string; until: number } | null; passenger?: boolean }
export interface Car { x: number; y: number; dir: Dir; art: VehicleArt; route: [number, number][]; leg: number; speed: number; top: number; stuck: number; big: boolean }
export interface Parked { kind: VehicleName; x: number; y: number; dir: Dir }
export interface Prompt { x: number; y: number; label: string; act: () => void }

const at = (tx: number, ty: number) => ({ x: tx * T + 8, y: ty * T + 13 });
export const HOME = at(TOWN.x + 8, TOWN.y + 12);
export const AUTO_STAND = { x: 61.5 * T, y: 48 * T + 12 };
export const facing = (x: number, y: number, tx: number, ty: number): Dir => (Math.abs(tx - x) > Math.abs(ty - y) ? (tx > x ? "right" : "left") : ty > y ? "down" : "up");
export const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
export const isSolid = (x: number, y: number) => solid[Math.floor(y / T)]?.[Math.floor(x / T)] !== 0;
export const groundAt = (x: number, y: number) => ground[Math.floor(y / T)]?.[Math.floor(x / T)];
export const setSolid = (cells: [number, number][], on: 0 | 1) => cells.forEach(([x, y]) => { solid[y][x] = on; });

export const player: Walker & { route: [number, number][]; then: (() => void) | null; vx: number; vy: number; sheet: Sheet } = { ...HOME, dir: "up", t: 0, moving: false, route: [], then: null, vx: 0, vy: 0, sheet: sheet("boy") };
export const trail: [number, number][] = [];
export const npcs: Npc[] = Object.entries(PEOPLE).filter(([id]) => id !== "cow").map(([id, p]) => ({ id, name: p.name, x: p.x * T + 8, y: p.y * T + 14, dir: "down", t: 0, moving: false, sheet: sheet(id) }));
npcs.forEach((n) => setSolid([[Math.floor(n.x / T), Math.floor(n.y / T)], [Math.floor(n.x / T), Math.floor(n.y / T) + 1]], 1));

const COW_ROAD = { x: (TOWN.x + 30) * T, y: (TOWN.y + 16) * T + 14 }, COW_GRASS = { x: (TOWN.x + 29) * T, y: (TOWN.y + 19) * T + 8 };
const COW_CELLS: [number, number][] = [[29, 15], [30, 15], [29, 16], [30, 16]].map(([x, y]) => [x + TOWN.x, y + TOWN.y]);
export const cow = { ...COW_ROAD, blocking: false, walking: false };
export function placeCow(blocking: boolean) { setSolid(COW_CELLS, blocking ? 1 : 0); Object.assign(cow, blocking ? COW_ROAD : COW_GRASS, { blocking, walking: false }); }
export function moveCow(dt: number) {
  if (!cow.walking) return; const d = distance(cow, COW_GRASS), s = 22 * dt;
  if (d < s) { Object.assign(cow, COW_GRASS); cow.walking = false; } else { cow.x += ((COW_GRASS.x - cow.x) / d) * s; cow.y += ((COW_GRASS.y - cow.y) / d) * s; }
}
export function cowLeaves() { setSolid(COW_CELLS, 0); cow.blocking = false; cow.walking = true; }

export const dog = { x: 56 * T, y: 47 * T, t: 0, moving: false, left: false, goal: null as [number, number] | null, wait: 1 };
export const HUNT = { ball: at(TOWN.x + 19, TOWN.y + 28), buffalo: at(63, 84) };
export const parked: Parked[] = [];
export const JAIL_DOOR = at(115, 39);
export function parkAll() { parked.length = 0; parked.push({ kind: "scooter", x: 42 * T + 6, y: 41 * T + 12, dir: "right" }, { kind: "auto", ...AUTO_STAND, dir: "right" }); }
parkAll();

/** Copies positions into the save, so everything is where you left it next time. */
export function rememberPlaces() {
  const g = useGame.getState(); if (!g.playing || trip.active || g.room || g.cutscene) return;
  const here = { x: Math.round(player.x), y: Math.round(player.y) }, rides = parked.map((p) => ({ ...p }));
  if (g.vehicle) rides.push({ kind: g.vehicle, ...here, dir: player.dir });
  g.set({ spot: here, rides }); useGame.getState().save();
}
/** Puts you and your vehicles back where they were. */
export function restorePlaces() {
  const g = useGame.getState(); if (!g.hasSave && !g.spot) return;
  if (g.spot && !isSolid(g.spot.x, g.spot.y)) Object.assign(player, g.spot);
  for (const r of g.rides) { const p = parked.find((x) => x.kind === r.kind); if (p && !isSolid(r.x, r.y)) Object.assign(p, r); }
}
/** A tile near you that is free to stand on. */
export function freeSpot(x: number, y: number): { x: number; y: number } | null {
  const tx = Math.floor(x / T), ty = Math.floor(y / T);
  for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 1], [-2, 1], [2, -1], [-2, -1], [3, 0], [-3, 0], [1, 2], [-1, 2], [0, 3], [0, -3]]) if ([0, 1].every((k) => solid[ty + dy]?.[tx + dx + k - (dx < 0 ? 1 : 0)] === 0)) return { x: (tx + dx) * T + 8, y: (ty + dy) * T + 12 };
  return null;
}

/* ---------- the crowd ---------- */
const strolls = (x: number, y: number) => solid[y]?.[x] === 0 && ["path", "stone", "sand", "turf", "bridge"].includes(ground[y][x]);
const spots: [number, number][] = []; for (let y = 8; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (strolls(x, y)) spots.push([x, y]);
export function newPedestrian(tile = spots[Math.floor(Math.random() * spots.length)]): Pedestrian { const look = randomLook(Math.random); return { ...at(tile[0], tile[1]), dir: "down", t: 0, moving: false, look, sheet: sheetFor(look), wait: Math.random() * 2, jumpX: 0, jumpY: 0, jump: 0, bubble: null }; }
export const crowd: Pedestrian[] = Array.from({ length: 38 }, () => newPedestrian());

/** The passer-by you are talking to. They stand still until you walk away. */
export const company: { person: Pedestrian | null } = { person: null };
export const dressStranger = (p: Pedestrian) => { const id = p.look.woman ? "stranger_f" : "stranger_m"; LOOKS[id] = p.look; return id; };

export const cars: Car[] = [];
export const chaser = { active: false, x: 0, y: 0, dir: "down" as Dir, route: [] as [number, number][], think: 0, siren: 0, away: 0 };
/** A scripted trip in Salim's auto or Kishan's boat. */
export const trip = { active: false, by: "auto" as "auto" | "boat", x: 0, y: 0, dir: "right" as Dir, route: [] as [number, number][], speed: 0, end: [0, 0] as [number, number] };
export const fare: { person: Pedestrian | null; goal: { x: number; y: number } | null } = { person: null, goal: null };
export const camera = { x: 0, y: 0, zoom: 3 };
/** The on-screen joystick: -1 to 1 on each axis. */
export const stick = { x: 0, y: 0 };
export const view = { near: null as Prompt | null, promptEl: null as HTMLButtonElement | null, minimap: null as HTMLCanvasElement | null, actionEl: null as HTMLButtonElement | null };
