import { type Img, make, rnd } from "../art/raster";
import { steps } from "../art/landmarks";
import { H, T, TOWN, W, ground, type Ground } from "./map";

const COLOUR: Record<Ground, [string, string, string]> = {
  grass: ["#83b653", "#77a94a", "#96c763"], turf: ["#93c95c", "#88bf52", "#a8d975"], path: ["#dcaa6b", "#cc9656", "#ebc084"], sand: ["#ecd09a", "#dcbb80", "#f7e2b8"],
  stone: ["#d8c3a8", "#c3ab8d", "#e7d7c1"], water: ["#3f9fb5", "#358ea6", "#6cc3d0"], bridge: ["#b67c46", "#8d5a32", "#cf9860"],
  road: ["#6b6478", "#5f586c", "#7a7388"], rail: ["#a89a8c", "#958676", "#bdb0a3"], field: ["#a8764a", "#94643c", "#bc8a5c"], tea: ["#6ea84e", "#5f9843", "#80ba5e"],
};
const isRoad = (x: number, y: number) => ground[y]?.[x] === "road";

/** Paints the whole ground once, at full size. */
export const groundPicture: Img = make(W * T, H * T, ({ g, r }) => {
  const R = rnd;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = ground[y][x], [a, dark, light] = COLOUR[k], X = x * T, Y = y * T;
    r(X, Y, T, T, a);
    if (k === "grass" || k === "tea") { for (let i = 0; i < 4; i++) { const gx = X + R() * 13, gy = Y + 1 + R() * 12; r(gx, gy, 1, 2, dark); r(gx + 1, gy - 1, 1, 2, i ? dark : light); } if (k === "grass" && R() < 0.05) r(X + 4 + R() * 6, Y + 4 + R() * 6, 2, 2, R() < 0.5 ? "#fff8ea" : "#ffd35c"); }
    if (k === "turf") { if (Math.floor(x / 2) % 2) r(X, Y, T, T, dark); if (R() < 0.3) r(X + R() * 13, Y + R() * 13, 1, 2, light); }
    if (k === "path" || k === "sand") for (let i = 0; i < 4; i++) r(X + R() * 14, Y + R() * 15, 2, 1, i % 2 ? dark : light);
    if (k === "field") for (let i = 2; i < T; i += 5) { r(X, Y + i, T, 2, dark); r(X, Y + i + 2, T, 1, light); }
    if (k === "stone") { r(X, Y + 7, T, 1, dark); r(X, Y + 15, T, 1, dark); r(X + 5, Y, 1, 7, dark); r(X + 12, Y + 8, 1, 7, dark); if (R() < 0.4) r(X + 6, Y + 1, 6, 1, light); }
    if (k === "water") for (let i = 0; i < 2; i++) r(X + R() * 10, Y + R() * 15, 5, 1, dark);
    if (k === "bridge") { for (let i = 0; i < 4; i++) { r(X + i * 4, Y, 1, T, dark); r(X + i * 4 + 1, Y, 1, T, light); } if (y === TOWN.y + 15) { r(X, Y, T, 3, "#7a4a2f"); r(X, Y, T, 1, "#cf9860"); } else r(X, Y + 13, T, 3, "#7a4a2f"); }
    if (k === "road") {
      for (let i = 0; i < 3; i++) r(X + R() * 14, Y + R() * 15, 2, 1, i % 2 ? dark : light);
      const up = isRoad(x, y - 1), down = isRoad(x, y + 1), left = isRoad(x - 1, y), right = isRoad(x + 1, y);
      if (!up) { r(X, Y, T, 2, "#d9cfc2"); r(X, Y + 2, T, 1, "#4d475a"); } if (!down) { r(X, Y + 14, T, 2, "#d9cfc2"); r(X, Y + 13, T, 1, "#4d475a"); } if (!left) { r(X, Y, 2, T, "#d9cfc2"); r(X + 2, Y, 1, T, "#4d475a"); } if (!right) { r(X + 14, Y, 2, T, "#d9cfc2"); r(X + 13, Y, 1, T, "#4d475a"); }
      // dashes down the middle of each four-tile road, but not across junctions
      const across = isRoad(x, y - 2) && isRoad(x, y + 1) && !isRoad(x, y - 3) && !isRoad(x, y + 2), along = isRoad(x - 2, y) && isRoad(x + 1, y) && !isRoad(x - 3, y) && !isRoad(x + 2, y);
      if (across && x % 2) r(X + 2, Y - 1, 12, 2, "#fff4dc"); if (along && y % 2) r(X - 1, Y + 2, 2, 12, "#fff4dc");
    }
    if (k === "rail") { if (y === 4) for (let i = 0; i < 2; i++) { r(X + i * 8 + 1, Y + 8, 4, 32, "#7a5a44"); r(X + i * 8 + 1, Y + 8, 1, 32, "#94705a"); } }
    const next = (dx: number, dy: number) => ground[y + dy]?.[x + dx] ?? k;
    if (["path", "stone", "sand", "field"].includes(k)) for (let i = 0; i < T; i += 2) { const n = R() * 3; if (next(0, -1) === "grass") r(X + i, Y, 2, n, COLOUR.grass[1]); if (next(0, 1) === "grass") r(X + i, Y + T - n, 2, n, COLOUR.grass[0]); if (next(-1, 0) === "grass") r(X, Y + i, n, 2, COLOUR.grass[0]); if (next(1, 0) === "grass") r(X + T - n, Y + i, n, 2, COLOUR.grass[0]); }
    if (k === "water") { const dry = (dx: number, dy: number) => !["water", "bridge", "road", "rail"].includes(next(dx, dy)); if (dry(0, -1)) { r(X, Y, T, 4, "#a56d3d"); r(X, Y + 4, T, 2, "#2f7d94"); } if (dry(-1, 0)) r(X, Y, 2, T, "#cc9656"); if (dry(1, 0)) r(X + 14, Y, 2, T, "#cc9656"); if (dry(0, 1)) r(X, Y + 13, T, 3, "#cc9656"); }
  }
  for (const y of [4 * T + 12, 4 * T + 34]) { r(0, y, W * T, 2, "#d9dbe4"); r(0, y + 2, W * T, 1, "#5b5468"); }
  for (const x of [66, 67, 68]) for (const y of [22, 68]) { r(x * T, y * T - 3, T, 5, "#b9a796"); r(x * T, (y + 4) * T - 2, T, 5, "#b9a796"); r(x * T + 6, y * T - 3, 3, 5, "#8d7c6c"); }
  g.drawImage(steps, 60 * T, 74 * T, 96, 200);
  // zebra crossings where the old main street meets the ring road
  for (const x of [28, 90]) for (let i = 0; i < 6; i++) r(x * T + 3 + i * 10, 45 * T, 5, 32, "#fff4dc");
  for (const [x, y] of [[TOWN.x * T + 230, TOWN.y * T + 432], [TOWN.x * T + 262, TOWN.y * T + 452], [1074, 300], [1080, 900], [1070, 1010], [1640, 1290], [1700, 1330], [1800, 1280], [1830, 1340]]) { r(x, y, 8, 4, "#4f9444"); r(x + 1, y - 1, 6, 6, "#4f9444"); r(x + 3, y, 3, 2, "#ff8fb0"); r(x + 4, y - 1, 1, 1, "#fff"); }
});

export const ripples: [number, number, number][] = [];
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (ground[y][x] === "water" && (x * 7 + y * 13) % 5 === 0) ripples.push([x * T + 3, y * T + 8, (x * 3 + y) % 7]);

/** The small picture used by the minimap and the big map: 2 pixels per tile. */
export const mapPicture: Img = make(W * 2, H * 2, ({ r }) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) r(x * 2, y * 2, 2, 2, COLOUR[ground[y][x]][0]); });
