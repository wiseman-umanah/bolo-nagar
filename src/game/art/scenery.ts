import { INK, flip, type Img, type Rect, make, outlined, rnd, shade } from "./raster";

export const tree = (fruit: boolean): Img => outlined(make(34, 42, ({ r, o }) => {
  r(14, 28, 6, 13, "#7a4a2f"); r(14, 28, 2, 13, "#94603c"); r(12, 39, 10, 2, "#7a4a2f");
  o(17, 17, 15, 13, "#3f7d3a"); o(10, 13, 9, 9, "#4f9444"); o(22, 11, 9, 9, "#4f9444"); o(15, 8, 8, 6, "#68ad50"); o(24, 15, 5, 4, "#68ad50");
  for (let i = 0; i < 14; i++) r(5 + rnd() * 24, 6 + rnd() * 20, 2, 1, i % 2 ? "#7fc25f" : "#35692f");
  if (fruit) for (const [x, y] of [[8, 20], [16, 24], [25, 21], [20, 13], [11, 12]]) { r(x, y, 3, 4, "#ffb02e"); r(x, y, 1, 2, "#ffe08a"); }
}));
export const bush = outlined(make(18, 13, ({ r, o }) => { o(9, 7, 8, 5, "#4f9444"); o(6, 5, 4, 3, "#68ad50"); r(4, 6, 2, 2, "#ff8fb0"); r(11, 4, 2, 2, "#ff8fb0"); r(13, 8, 2, 2, "#ff8fb0"); }));
export const marigolds = make(16, 16, ({ r }) => { for (const [x, y] of [[1, 3], [6, 1], [11, 4], [3, 9], [9, 9], [13, 11]]) { r(x + 1, y + 2, 1, 4, "#3f7d3a"); r(x, y, 3, 3, "#f28a2e"); r(x + 1, y, 1, 3, "#ffc629"); r(x, y + 1, 3, 1, "#ffc629"); } });

function windowAt(r: Rect, x: number, y: number, lit: boolean) { r(x, y, 12, 12, INK); r(x + 1, y + 1, 10, 10, lit ? "#ffe08a" : "#4d6d9a"); r(x + 1, y + 1, 10, 3, lit ? "#fff3c4" : "#6f92bd"); r(x + 5, y + 1, 1, 10, INK); r(x - 3, y, 3, 12, "#2f8f83"); r(x + 12, y, 3, 12, "#2f8f83"); for (let i = 2; i < 11; i += 3) { r(x - 3, y + i, 3, 1, "#25746a"); r(x + 12, y + i, 3, 1, "#25746a"); } }
export interface HouseLook { w: number; h: number; wall: string; trim: string; door?: string; sign?: 1; tank?: 1 }
/** Returns the house and a second picture holding only its lit windows. */
export function house({ w, h, wall, trim, door = "#7a3b2e", sign, tank }: HouseLook): { img: Img; glow: Img } {
  const W = w * 16, H = h * 16 + 10;
  const img = outlined(make(W - 2, H, ({ r }) => {
    const top = 14, roof = Math.round(H * 0.4), X = W - 2;
    if (tank) { r(X - 26, 0, 16, 14, "#3b3f55"); r(X - 26, 3, 16, 1, "#575c78"); r(X - 26, 7, 16, 1, "#575c78"); }
    r(0, top, X, roof - top + 6, shade(wall, 22)); r(3, top + 5, X - 6, roof - top - 5, shade(wall, 40)); // terrace
    for (let x = 0; x < X; x += 8) { r(x, top - 4, 5, 5, trim); r(x + 1, top - 3, 2, 2, shade(trim, 30)); }
    r(0, top, X, 3, trim);
    r(0, roof + 4, X, H - roof - 4, wall); r(0, roof + 2, X, 5, trim); r(0, roof + 7, X, 2, shade(wall, -34));
    for (let i = 0; i < 10; i++) r(rnd() * (X - 6), roof + 14 + rnd() * (H - roof - 26), 5, 1, shade(wall, -14));
    r(0, H - 6, X, 6, shade(wall, -40));
    const dx = Math.round(X / 2) - 9, dy = H - 30;
    r(dx - 3, dy - 3, 24, 33, trim); r(dx, dy, 18, 30, INK); r(dx + 1, dy + 1, 8, 29, door); r(dx + 10, dy + 1, 7, 29, door); for (const x of [dx + 2, dx + 11]) { r(x, dy + 4, 5, 9, shade(door, -22)); r(x, dy + 16, 5, 9, shade(door, -22)); }
    for (let i = 0; i < 8; i++) { r(dx - 2 + i * 3, dy + (i % 2 ? 2 : 1), 2, 3, i % 2 ? "#3f9a48" : "#ffb02e"); }
    windowAt(r, Math.round((dx - 3) / 2) - 5, H - 30, false); windowAt(r, Math.round((X + dx + 21) / 2) - 6, H - 30, false);
    if (sign) { r(8, roof - 6, X - 16, 13, INK); r(9, roof - 5, X - 18, 11, "#fff"); r(9, roof + 4, X - 18, 2, "#d7dbe2"); const c = Math.round(X / 2); r(c - 2, roof - 4, 4, 9, "#2f9e58"); r(c - 5, roof - 1, 10, 3, "#2f9e58"); for (const s of [-1, 1]) { r(c + s * 18 - 6, roof - 1, 12, 3, "#2f9e58"); } }
  }));
  const X = W - 2, dx = Math.round(X / 2) - 9;
  const glow = make(W, H + 2, ({ r }) => { for (const x of [Math.round((dx - 3) / 2) - 5, Math.round((X + dx + 21) / 2) - 6]) { r(x + 2, H - 28, 10, 10, "#ffd877"); r(x + 6, H - 28, 1, 10, "#a8713a"); r(x + 2, H - 28, 10, 2, "#fff0bd"); } });
  return { img, glow };
}
export const temple = outlined(make(110, 128, ({ r, o }) => {
  r(54, 0, 2, 16, "#7a4a2f"); r(56, 1, 14, 4, "#f07d2b"); r(56, 5, 10, 3, "#f07d2b"); o(55, 17, 4, 3, "#ffc629");
  for (let i = 0; i < 9; i++) { const w = 12 + i * 5; r(55 - w / 2, 20 + i * 6, w, 6, i % 2 ? "#f6e6cf" : "#fff8ea"); r(55 - w / 2, 25 + i * 6, w, 1, "#e0a15a"); r(53, 21 + i * 6, 4, 4, "#f07d2b"); }
  for (const x of [18, 92]) { o(x, 50, 3, 2, "#ffc629"); for (let i = 0; i < 4; i++) { const w = 8 + i * 5; r(x - w / 2, 53 + i * 5, w, 5, i % 2 ? "#f6e6cf" : "#fff8ea"); r(x - w / 2, 57 + i * 5, w, 1, "#e0a15a"); } }
  r(4, 73, 102, 40, "#fff8ea"); r(2, 71, 106, 5, "#f07d2b"); r(4, 76, 102, 2, "#d8b98c");
  for (const x of [8, 26, 74, 92]) { r(x, 78, 9, 35, "#f6e6cf"); r(x, 78, 9, 3, "#ffc629"); r(x, 109, 9, 4, "#ffc629"); r(x + 7, 81, 2, 28, "#dcc39c"); }
  r(41, 82, 28, 31, INK); o(55, 83, 13, 7, INK); r(45, 86, 20, 27, "#6d2a3f"); r(53, 96, 4, 10, "#ffc629"); o(55, 94, 3, 3, "#ffe08a"); r(54, 76, 2, 6, "#b98a2c"); o(55, 84, 3, 3, "#ffc629");
  r(0, 113, 110, 5, "#e8d2ae"); r(20, 118, 70, 5, "#d9bf96"); r(28, 123, 54, 5, "#c9ab7f");
}));
const WARES: Record<string, [string, number][]> = {
  sweet: [["#ffb02e", 8], ["#f07d2b", 22], ["#fff4dc", 36], ["#c97b3c", 50]],
  veg: [["#e4483f", 8], ["#5a3a85", 22], ["#f28a2e", 36], ["#58a84a", 50]],
};
export const stall = (kind: "chai" | "veg" | "sweet"): Img => outlined(make(62, 50, ({ r, o }) => {
  const [a, b] = kind === "chai" ? ["#d64b3a", "#fff4dc"] : kind === "sweet" ? ["#d9245f", "#ffd35c"] : ["#2f8f4e", "#ffd35c"];
  r(3, 12, 3, 38, "#7a4a2f"); r(56, 12, 3, 38, "#7a4a2f"); r(6, 18, 50, 14, "#4a3140");
  for (let i = 0; i < 10; i++) { r(i * 6.2, 0, 6.3, 14, i % 2 ? a : b); r(i * 6.2 + 1, 14, 4, 3, i % 2 ? a : b); } r(0, 11, 62, 2, "rgba(43,27,58,.25)");
  r(1, 31, 60, 5, "#c98f52"); r(1, 36, 60, 14, "#a56d3d"); for (let x = 1; x < 60; x += 10) r(x, 36, 1, 14, "#7a4a2f"); r(1, 42, 60, 1, "#8d5a32");
  if (kind === "chai") { r(10, 22, 13, 9, "#b9bcc9"); r(12, 19, 9, 3, "#d9dbe4"); r(23, 24, 4, 2, "#b9bcc9"); r(7, 24, 3, 5, "#8a8da0"); for (let i = 0; i < 4; i++) { r(31 + i * 6, 25, 4, 6, "#c97b3c"); r(31 + i * 6, 25, 4, 1, "#f3dcbf"); } r(8, 39, 14, 7, "#f07d2b"); r(38, 39, 14, 7, "#ffc629"); }
  else WARES[kind].forEach(([c, x]) => { r(x - 7, 27, 13, 5, "#7a4a2f"); for (let i = 0; i < 4; i++) o(x - 5 + i * 3, 25 + (i % 2), 2, 2, c); r(x - 4, 23, 2, 1, "#fff"); });
}));
  export const dog = [0, 1].map((f) => outlined(make(17, 13, ({ r }) => { r(2, 4, 10, 5, "#d79a55"); r(10, 1, 6, 5, "#d79a55"); r(10, 0, 2, 3, "#9c6331"); r(15, 3, 2, 2, "#9c6331"); r(13, 2, 1, 1, INK); r(0, 1 + f, 2, 4, "#d79a55"); r(3, 9, 2, 3 - f, "#c1854a"); r(9, 9, 2, 2 + f, "#c1854a"); r(4, 6, 6, 2, "#f0c99a"); })));
export const charpai = outlined(make(32, 18, ({ r }) => { r(0, 2, 32, 12, "#8d5a32"); r(2, 4, 28, 8, "#f3dcbf"); for (let x = 2; x < 30; x += 4) r(x, 4, 2, 8, "#d9245f"); r(3, 5, 7, 6, "#fff"); r(1, 14, 2, 4, "#7a4a2f"); r(29, 14, 2, 4, "#7a4a2f"); }));
export const tulsi = outlined(make(13, 21, ({ r, o }) => { o(6, 5, 5, 4, "#4f9444"); r(3, 3, 2, 2, "#7fc25f"); r(8, 5, 2, 2, "#7fc25f"); r(2, 10, 9, 8, "#f07d2b"); r(0, 17, 13, 4, "#e8d2ae"); r(5, 12, 3, 4, "#fff8ea"); }));
export const lamp = outlined(make(8, 34, ({ r }) => { r(3, 8, 2, 25, "#46507a"); r(1, 31, 6, 3, "#46507a"); r(1, 0, 6, 8, "#46507a"); r(2, 2, 4, 5, "#ffe08a"); }));
export const pump = outlined(make(14, 20, ({ r }) => { r(4, 4, 5, 13, "#3f7da8"); r(3, 2, 7, 3, "#2f5f85"); r(9, 7, 4, 2, "#3f7da8"); r(12, 8, 2, 3, "#3f7da8"); r(0, 1, 4, 2, "#2f5f85"); r(0, 3, 1, 6, "#2f5f85"); r(1, 17, 12, 3, "#b9a796"); }));
export const bench = outlined(make(30, 14, ({ r }) => { r(0, 0, 30, 3, "#a56d3d"); r(0, 4, 30, 3, "#c98f52"); r(2, 7, 3, 7, "#5b4a6b"); r(25, 7, 3, 7, "#5b4a6b"); }));
export const ball = outlined(make(6, 6, ({ r, o }) => { o(2, 2, 2, 2, "#e4483f"); r(1, 1, 1, 1, "#ffb0a6"); r(3, 3, 1, 1, "#fff"); }));
export const pot = outlined(make(9, 10, ({ r, o }) => { o(4, 6, 4, 3, "#c8553d"); r(2, 0, 5, 2, "#c8553d"); r(3, 2, 3, 2, "#a5422e"); r(2, 5, 2, 1, "#e58a6e"); }));

export const rangoli = make(30, 26, ({ o }) => { for (const [R, c] of [[14, "#fff8ea"], [12, "#d9245f"], [9, "#ffc629"], [6, "#2f8f83"], [3, "#fff8ea"], [1, "#d9245f"]] as [number, string][]) o(14, 12, R, Math.round(R * 0.85), c); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; o(14 + Math.round(Math.cos(a) * 11), 12 + Math.round(Math.sin(a) * 9), 1, 1, "#fff8ea"); } });
export const cycle = outlined(make(28, 18, ({ r, o }) => { for (const x of [5, 22]) { o(x, 12, 5, 5, "#46507a"); o(x, 12, 3, 3, "#d8c3a8"); r(x, 12, 1, 1, INK); } r(5, 11, 9, 2, "#e4483f"); r(9, 5, 2, 7, "#e4483f"); r(10, 5, 9, 2, "#e4483f"); r(18, 2, 2, 10, "#e4483f"); r(13, 7, 2, 5, "#e4483f"); r(7, 3, 6, 2, INK); r(17, 1, 5, 2, INK); r(20, 5, 5, 4, "#c98f52"); }));
export const peacock = outlined(make(26, 26, ({ r, o }) => { o(12, 11, 11, 10, "#2f8f4e"); for (let i = 0; i < 9; i++) { const a = Math.PI + (i * Math.PI) / 8; o(12 + Math.round(Math.cos(a) * 9), 11 + Math.round(Math.sin(a) * 8), 1, 1, "#ffc629"); r(12 + Math.round(Math.cos(a) * 9), 11 + Math.round(Math.sin(a) * 8), 1, 1, "#35508c"); } o(12, 17, 4, 5, "#2f6fb5"); r(11, 7, 3, 8, "#2f6fb5"); r(11, 5, 4, 4, "#2f6fb5"); r(15, 7, 2, 1, "#ffc629"); r(13, 6, 1, 1, "#fff"); r(11, 2, 1, 3, "#2f6fb5"); r(13, 2, 1, 3, "#2f6fb5"); r(10, 22, 1, 4, "#c98f52"); r(14, 22, 1, 4, "#c98f52"); }));
export const fountain = outlined(make(32, 36, ({ r, o }) => { o(15, 27, 15, 7, "#b9a796"); o(15, 26, 13, 5, "#3f9fb5"); o(15, 25, 8, 2, "#8fd3dc"); r(13, 10, 5, 16, "#d8c3a8"); o(15, 14, 8, 2, "#b9a796"); o(15, 13, 6, 1, "#8fd3dc"); r(14, 2, 3, 9, "#8fd3dc"); for (const x of [9, 21]) r(x, 14, 1, 11, "#8fd3dc"); r(12, 3, 1, 3, "#8fd3dc"); r(18, 3, 1, 3, "#8fd3dc"); }));
export const elephant = outlined(make(46, 38, ({ r, o }) => { o(18, 17, 17, 12, "#9a9db5"); for (const x of [5, 13, 24, 31]) { r(x, 24, 6, 13, "#8a8da6"); r(x, 35, 6, 2, "#e8d9b5"); } o(35, 13, 9, 9, "#9a9db5"); r(41, 15, 4, 15, "#9a9db5"); r(39, 28, 5, 3, "#8a8da6"); o(29, 13, 6, 8, "#8286a0"); o(29, 13, 4, 6, "#f0b9a8"); r(38, 11, 2, 2, INK); r(37, 19, 6, 2, "#fff8ea"); r(0, 12, 2, 10, "#8a8da6"); r(8, 5, 18, 12, "#d9245f"); r(8, 15, 18, 3, "#ffc629"); for (let x = 9; x < 26; x += 4) r(x, 18, 2, 2, "#ffc629"); o(17, 11, 3, 3, "#ffc629"); r(33, 3, 7, 4, "#f07d2b"); r(35, 7, 3, 3, "#ffc629"); }));
export const lights = outlined(make(26, 14, ({ r }) => { for (let i = 0; i < 6; i++) { const y = Math.round(4 * Math.sin((i * Math.PI) / 5)); r(i * 5, 2 + y, 4, 1, "#46507a"); r(i * 5, 4 + y, 3, 4, ["#ffc629", "#d9245f", "#6cc3d0"][i % 3]); } }));

export const dogLeft = dog.map(flip);

/** Cows and buffaloes, in two walking frames. */
const beast = (hide: string, patch: string, leg: string): Img[] => [0, 1].map((f) => outlined(make(34, 24, ({ r, o }) => {
    r(4, 4, 21, 12, hide); r(2, 6, 25, 8, hide); r(8, 4, 8, 6, patch); r(18, 9, 6, 5, patch);
    for (const [x, s] of [[4, f], [9, 1 - f], [18, f], [23, 1 - f]]) { r(x, 15, 3, 7 - s, leg); r(x, 21 - s, 3, 2, INK); }
    r(1, 5, 1, 9, "#d8c8a8"); r(0, 13, 2, 3, INK); r(24, 1, 8, 9, hide); r(30, 5, 4, 5, "#f0b9a8"); r(24, 0, 1, 2, "#e8d9b5"); r(30, 0, 1, 1, "#e8d9b5"); r(28, 4, 1, 2, INK); r(32, 7, 1, 1, INK); r(22, 3, 3, 2, "#f0b9a8"); r(23, 10, 5, 2, "#f28a2e"); r(24, 12, 3, 1, "#ffc629"); r(10, 16, 6, 1, "#f0b9a8");
  })));
export const cow = beast("#fffaf0", "#a5683f", "#eadfc9");
export const buffalo = beast("#4d4257", "#5d5068", "#3d3347");
