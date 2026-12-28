import { rnd, type Img } from "../art/raster";
import * as A from "../art/scenery";
import * as L from "../art/landmarks";
import * as V from "../art/vehicles";

/** The city is W x H tiles. One tile is T pixels. */
export const T = 16, W = 128, H = 92;
/** Extra rows below the city hold the insides of buildings. They are never seen from outside. */
export const ROWS = H + 18;
export type Ground = "grass" | "path" | "stone" | "water" | "bridge" | "road" | "rail" | "field" | "tea" | "sand" | "turf";
export interface Thing { img: Img; glow?: Img; x: number; y: number; base: number }
export interface Light { x: number; y: number; r: number }

export const solid = Array.from({ length: ROWS }, () => new Uint8Array(W));
export const ground: Ground[][] = Array.from({ length: ROWS }, () => new Array<Ground>(W).fill("grass"));
export const things: Thing[] = [];
export const lights: Light[] = [];
/** Where the old town begins. */
export const TOWN = { x: 36, y: 30 };

const paint = (kind: Ground, x: number, y: number, w: number, h: number) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (ground[j]?.[i]) ground[j][i] = kind; };
export const block = (x: number, y: number, w: number, h: number, on: 0 | 1 = 1) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (solid[j] && i >= 0 && i < W) solid[j][i] = on; };
interface PutOptions { h?: number; walk?: boolean; glow?: Img }
/** Stands a picture on the bottom of tile (x, y), centred across w tiles. */
export function put(img: Img, x: number, y: number, w = 1, { h = 1, walk = false, glow }: PutOptions = {}) {
  const base = (y + 1) * T;
  things.push({ img, glow, x: Math.round(x * T + (w * T - img.width) / 2), y: base - img.height, base });
  if (!walk) block(x, y - h + 1, w, h);
}
/** Adds something after the city is built, such as a shop purchase. */
export function add(...args: Parameters<typeof put>) { put(...args); things.sort((a, b) => a.base - b.base); }

const house = (x: number, y: number, w: number, h: number, look: Omit<A.HouseLook, "w" | "h">) => { const p = A.house({ w, h, ...look }); put(p.img, x, y + h - 1, w, { h, glow: p.glow }); lights.push({ x: (x + w / 2) * T, y: (y + h - 1) * T, r: 36 }); };
const landmark = (l: L.Landmark, x: number, y: number, w: number, h: number) => { put(l.img, x, y + h - 1, w, { h, glow: l.glow }); lights.push({ x: (x + w / 2) * T, y: (y + h) * T, r: 60 }); };
const lamp = (x: number, y: number) => { if (solid[y]?.[x]) return; put(A.lamp, x, y); lights.push({ x: x * T + 8, y: y * T - 14, r: 46 }); };

const mango = A.tree(true), neem = A.tree(false);
const open = (x: number, y: number) => ground[y]?.[x] === "grass" && !solid[y][x];
const plant = (img: Img, x: number, y: number, o?: PutOptions) => { if (open(x, y)) put(img, x, y, 1, o); };

/* ---------- roads and river ---------- */
export const ROAD = { north: 22, south: 68, west: 28, east: 90, farWest: 4, farEast: 120 };
function roads() {
  paint("water", 66, 0, 3, H); block(66, 0, 3, H);
  const span = ROAD.farEast + 4 - ROAD.farWest, drop = ROAD.south + 4 - ROAD.north;
  for (const y of [ROAD.north, ROAD.south]) paint("road", ROAD.farWest, y, span, 4);
  for (const x of [ROAD.farWest, ROAD.west, ROAD.east, ROAD.farEast]) paint("road", x, ROAD.north, 4, drop);
  block(66, ROAD.north, 3, 4, 0); block(66, ROAD.south, 3, 4, 0);
  paint("rail", 0, 4, W, 3); block(0, 4, W, 3);
}

/* ---------- old town ---------- */
function oldTown() {
  const { x: X, y: Y } = TOWN, p = (k: Ground, x: number, y: number, w: number, h: number) => paint(k, X + x, Y + y, w, h);
  p("path", -4, 15, 58, 2); p("path", 7, 9, 2, 6); p("path", 18, 9, 2, 6); p("path", 6, 9, 5, 3); p("stone", 13, 11, 15, 9); p("path", 11, 17, 2, 7); p("path", 8, 21, 5, 3); p("path", 24, 20, 2, 5);
  p("path", 39, 12, 3, 5); p("stone", 36, 12, 9, 2); p("path", 6, 17, 2, 21); p("path", 34, 17, 2, 21); p("path", 18, -4, 2, 6); p("path", 13, 0, 2, 11); p("path", 13, 0, 7, 2);
  p("water", 13, 26, 6, 4); p("water", 14, 25, 4, 1); p("water", 14, 30, 4, 1); block(X + 13, Y + 26, 6, 4); block(X + 14, Y + 25, 4, 1); block(X + 14, Y + 30, 4, 1);
  p("bridge", 30, 15, 3, 2); block(X + 30, Y + 15, 3, 2, 0);
  house(X + 4, Y + 3, 7, 6, { wall: "#f3a0b0", trim: "#fff4dc", door: "#2f8f83", tank: 1 });
  house(X + 15, Y + 3, 7, 6, { wall: "#8ecae6", trim: "#fff8ea", sign: 1 });
  house(X + 23, Y + 4, 6, 5, { wall: "#f3c55b", trim: "#c8553d", door: "#35508c", tank: 1 });
  house(X + 0, Y + 20, 5, 5, { wall: "#a9d18e", trim: "#fff4dc", door: "#d9245f" });
  house(X + 20, Y + 25, 7, 5, { wall: "#e88c5a", trim: "#fff4dc", door: "#2f8f4e", tank: 1 });
  house(X + 37, Y + 22, 6, 5, { wall: "#c5a3d9", trim: "#fff4dc", door: "#2f6fb5" });
  house(X + 46, Y + 20, 6, 5, { wall: "#f3a0b0", trim: "#c8553d", door: "#2f8f4e", tank: 1 });
  house(X + 46, Y + 4, 6, 5, { wall: "#8fd0b5", trim: "#fff4dc", door: "#d9245f" });
  put(A.temple, X + 37, Y + 11, 7, { h: 6 }); lights.push({ x: (X + 40.5) * T, y: (Y + 10) * T, r: 64 });
  put(A.stall("veg"), X + 14, Y + 13, 4, { h: 2 }); put(A.stall("chai"), X + 22, Y + 13, 4, { h: 2 });
  for (const x of [16, 24]) lights.push({ x: (X + x) * T, y: (Y + 12) * T, r: 42 });
  put(A.charpai, X + 1, Y + 11, 2); put(A.tulsi, X + 11, Y + 9); put(A.pump, X + 12, Y + 14); put(A.bench, X + 35, Y + 14, 2); put(A.bench, X + 9, Y + 25, 2);
  put(A.pot, X + 4, Y + 9); put(A.pot, X + 5, Y + 9); put(A.pot, X + 21, Y + 13);
  for (const [x, y] of [[9, 14], [20, 14], [28, 14], [13, 20], [34, 14], [43, 14], [13, 24]]) lamp(X + x, Y + y);
  for (const [x, y] of [[12, 5], [2, 7], [9, 20], [4, 18], [2, 28], [4, 30], [10, 30], [20, 23], [28, 23], [28, 30], [34, 4], [35, 9], [45, 9], [38, 20], [42, 19], [36, 29], [43, 30], [38, 31]]) plant(x % 2 ? mango : neem, X + x, Y + y);
  for (const [x, y] of [[3, 13], [11, 12], [29, 12], [29, 20], [21, 21], [14, 22], [19, 25], [12, 30], [45, 13], [36, 18], [27, 11]]) plant(A.bush, X + x, Y + y);
  for (const [x, y] of [[12, 10], [3, 9], [10, 18], [10, 19], [28, 18], [35, 11], [45, 11], [20, 31], [21, 31]]) plant(A.marigolds, X + x, Y + y, { walk: true });
}

/* ---------- the station, the fair and the tea hills ---------- */
function north() {
  paint("stone", 3, 7, 60, 2); paint("stone", 8, 15, 20, 4); paint("path", 15, 19, 3, 3); paint("stone", 26, 7, 3, 12);
  landmark(L.station, 9, 9, 16, 6); for (const x of [8, 13, 21, 26]) lamp(x, 18); for (const x of [6, 31, 40, 49, 58]) { put(A.bench, x, 8, 2); }
  put(L.waterTower, 4, 13, 2);
  paint("path", 33, 13, 30, 7); paint("path", 46, 19, 3, 3); put(L.gate("#d9245f"), 45, 20, 4, { walk: true }); block(45, 20, 1, 1); block(48, 20, 1, 1); 
  put(L.wheelBase, 45, 16, 4); put(L.tent("#d9245f", "#fff4dc"), 35, 15, 3); put(L.tent("#2f8f83", "#ffc629"), 39, 14, 3); put(L.tent("#35508c", "#fff4dc"), 53, 14, 3); put(L.tent("#f07d2b", "#fff4dc"), 57, 15, 3);
  for (const x of [34, 43, 51, 61]) lamp(x, 18);
  paint("tea", 73, 9, 48, 11); paint("path", 95, 9, 3, 13); paint("path", 73, 14, 48, 2);
  for (let y = 9; y < 20; y += 2) for (let x = 73; x < 121; x++) if (ground[y][x] === "tea" && y !== 15) put(L.teaBush, x, y);
  house(100, 14 - 3, 5, 3 + 1, { wall: "#fff4dc", trim: "#2f8f4e", door: "#7a3b2e" }); block(100, 11, 5, 4);
  for (let x = 72; x < W - 2; x += 3) if (x % 4) plant(neem, x, 2);
}

/* ---------- cricket ground, sweet shop and colony ---------- */
function west() {
  for (let y = 27; y < 44; y++) for (let x = 9; x < 27; x++) if (((x - 17.5) / 8.6) ** 2 + ((y - 35) / 8) ** 2 <= 1) ground[y][x] = "turf";
  paint("sand", 17, 32, 2, 7); put(L.stump, 17, 32, 2, { walk: true }); put(L.stump, 17, 38, 2, { walk: true });
  put(L.billboard("#2f8f83", "#ffc629"), 9, 28, 4);
  paint("stone", 9, 47, 18, 5); paint("path", 26, 48, 2, 3); put(A.stall("sweet"), 13, 49, 4, { h: 2 }); lights.push({ x: 15 * T, y: 48 * T, r: 42 });
  for (const x of [10, 22]) lamp(x, 47); put(A.bench, 21, 50, 2);
  house(9, 52, 6, 5, { wall: "#8ecae6", trim: "#fff4dc", door: "#d9245f", tank: 1 }); house(20, 52, 6, 5, { wall: "#f3c55b", trim: "#c8553d", door: "#2f8f83" });
  paint("path", 8, 57, 20, 3); house(9, 61, 6, 5, { wall: "#e88c5a", trim: "#fff4dc", door: "#35508c" }); house(20, 61, 6, 5, { wall: "#c5a3d9", trim: "#fff4dc", door: "#2f8f4e", tank: 1 }); paint("path", 8, 66, 20, 2); paint("path", 16, 60, 2, 6);
  for (const x of [8, 17, 26]) lamp(x, 58);
}

/* ---------- film city, police station and east colony ---------- */
function east() {
  paint("stone", 94, 36, 26, 5); landmark(L.cinema, 95, 29, 13, 7); landmark(L.police, 111, 30, 7, 6);
  for (const x of [95, 109, 119]) lamp(x, 40); put(L.billboard("#d9245f", "#ffc629"), 104, 43, 4);
  paint("path", 94, 51, 26, 3); paint("path", 106, 41, 2, 10);
  const looks = [{ wall: "#f3a0b0", trim: "#fff4dc", door: "#2f6fb5" }, { wall: "#8fd0b5", trim: "#c8553d", door: "#7a3b2e", tank: 1 as const }, { wall: "#f3c55b", trim: "#fff4dc", door: "#d9245f" }, { wall: "#8ecae6", trim: "#c8553d", door: "#2f8f4e", tank: 1 as const }, { wall: "#e88c5a", trim: "#fff4dc", door: "#35508c" }, { wall: "#c5a3d9", trim: "#ffc629", door: "#2f8f83" }];
  [[96, 46], [111, 46], [96, 59], [104, 59], [112, 59]].forEach(([x, y], i) => house(x, y, 6, 5, looks[i])); paint("path", 94, 64, 26, 2);
  for (const x of [95, 103, 110, 118]) lamp(x, 54); put(A.pump, 109, 56);
}

/* ---------- farms, river steps, fort and lake ---------- */
function south() {
  paint("path", 28, 72, 3, 9); paint("path", 6, 79, 57, 3);
  for (const [x, y, w, h, kind] of [[6, 74, 16, 5, 0], [6, 82, 16, 8, 1], [36, 74, 18, 5, 1], [36, 82, 18, 7, 0]] as const) { paint("field", x, y, w, h); const art = kind ? L.crop("#4f9444", "#ffc629") : L.crop("#b88a3e", "#e8c26a"); for (let j = y + 1; j < y + h; j += 2) for (let i = x; i < x + w; i++) put(art, i, j, 1, { walk: true }); }
  put(L.hut, 23, 78, 5, { h: 4 }); put(V.tractor, 32, 78, 3); put(L.haystack, 24, 84, 2); put(L.haystack, 27, 85, 2); put(A.pump, 33, 84);
  paint("sand", 60, 74, 6, 13); paint("path", 57, 72, 3, 9); lamp(59, 76); lamp(59, 84);
  paint("water", 66, 74, 6, 18); block(66, 74, 6, 18); paint("path", 72, 79, 2, 3); paint("stone", 74, 81, 15, 8); landmark(L.fort, 74, 74, 14, 7); paint("path", 88, 72, 2, 12);
  for (const x of [76, 85]) lamp(x, 87);
  for (let y = 75; y < 89; y++) for (let x = 95; x < 122; x++) { const d = ((x - 108) / 11.5) ** 2 + ((y - 82) / 5.6) ** 2; if (d <= 1) { ground[y][x] = "water"; solid[y][x] = 1; } else if (d <= 1.45) ground[y][x] = "sand"; }
  paint("path", 107, 72, 3, 4); put(A.bench, 104, 75, 2); put(A.bench, 111, 75, 2); lamp(106, 74); lamp(110, 74);
}

function roadside() {
  for (let x = 10; x < W - 6; x += 11) for (const y of [21, 26, 67, 72]) if (ground[y][x] === "grass") lamp(x, y);
  for (let y = 30; y < 66; y += 9) for (const x of [8, 27, 32, 89, 94, 119]) if (ground[y][x] === "grass") lamp(x, y);
  for (let x = 0; x < W; x += 2) { plant(x % 3 ? neem : mango, x, H - 1); plant(neem, x, 1); } for (let y = 9; y < H; y += 2) { plant(neem, 0, y); plant(y % 3 ? neem : mango, W - 1, y); plant(mango, 2, y); plant(neem, 125, y); }
  // scatter, but keep a gap beside every road and path
  const clear = (x: number, y: number) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (ground[y + j]?.[x + i] !== "grass" || solid[y + j][x + i]) return false; return true; };
  for (let i = 0; i < 1500; i++) { const x = 1 + Math.floor(rnd() * (W - 2)), y = 8 + Math.floor(rnd() * (H - 10)), k = rnd(); if (!clear(x, y)) continue; if (k < 0.3) put(k < 0.12 ? mango : neem, x, y); else if (k < 0.55) put(A.bush, x, y); else put(A.marigolds, x, y, 1, { walk: true }); }
  block(0, 0, W, 3); block(0, 0, 1, H); block(W - 1, 0, 1, H); block(0, H - 1, W, 1);
}

block(0, H, W, ROWS - H); // rooms are opened up one by one
roads(); put(L.busStop, 32, 59, 4); paint("path", 32, 60, 11, 3); oldTown(); north(); west(); east(); south(); roadside();
things.sort((a, b) => a.base - b.base);
