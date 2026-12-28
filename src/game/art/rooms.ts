import { ROOMS, ROOM_H, ROOM_W, type Item, type Room } from "@/data/rooms";
import { INK, type Img, type Pen, make, outlined, rnd, shade } from "./raster";

const T = 16;
/* One small drawing per object, named by its meaning. Each draws upwards from the bottom of its tiles. */
const DRAW: Record<string, [number, number, (p: Pen) => void]> = {
  bed: [32, 46, ({ r }) => { r(0, 0, 32, 46, "#7a4a2f"); r(2, 5, 28, 36, "#d9245f"); r(2, 5, 28, 10, "#fff8ea"); r(4, 7, 11, 6, "#e8d9e8"); r(17, 7, 11, 6, "#e8d9e8"); for (let y = 18; y < 40; y += 6) for (let x = 4; x < 28; x += 6) r(x, y, 3, 3, "#ffc629"); }],
  stove: [32, 22, ({ r }) => { r(0, 6, 32, 16, "#c8553d"); r(0, 6, 32, 3, "#e58a6e"); r(4, 13, 10, 7, INK); r(18, 13, 10, 7, INK); r(6, 16, 6, 4, "#ffb02e"); r(20, 16, 6, 4, "#ffb02e"); r(4, 0, 11, 6, "#8a8da0"); r(3, 0, 13, 2, "#b9bcc9"); r(19, 1, 9, 5, "#46507a"); }],
  "water pot": [14, 20, ({ r, o }) => { o(6, 13, 6, 6, "#c8553d"); r(3, 1, 7, 3, "#e58a6e"); r(4, 4, 5, 4, "#a5422e"); r(2, 10, 3, 2, "#e58a6e"); }],
  table: [32, 20, ({ r }) => { r(0, 5, 32, 7, "#c98f52"); r(0, 11, 32, 2, "#8d5a32"); r(2, 13, 3, 7, "#7a4a2f"); r(27, 13, 3, 7, "#7a4a2f"); r(6, 2, 7, 4, "#fff8ea"); r(8, 1, 3, 2, "#e4483f"); r(20, 1, 5, 5, "#c97b3c"); r(20, 1, 5, 1, "#f3dcbf"); }],
  clock: [13, 13, ({ r, o }) => { o(6, 6, 6, 6, "#7a4a2f"); o(6, 6, 4, 4, "#fff8ea"); r(6, 3, 1, 4, INK); r(6, 6, 3, 1, INK); }],
  window: [16, 18, ({ r }) => { r(0, 0, 16, 18, "#2f8f83"); r(2, 2, 12, 14, "#8ecae6"); r(2, 10, 12, 6, "#83b653"); r(7, 2, 2, 14, "#2f8f83"); r(10, 4, 3, 3, "#ffd35c"); }],
  cupboard: [48, 38, ({ r }) => { r(0, 0, 48, 38, "#8d5a32"); for (const y of [3, 15, 27]) { r(2, y, 44, 9, "#5f3823"); for (let x = 4; x < 44; x += 6) { const c = ["#e4483f", "#5bb0c9", "#ffc629", "#fff8ea", "#6fae5a"][(x + y) % 5]; r(x, y + 3, 4, 6, c); r(x + 1, y + 1, 2, 2, "#fff"); } } }],
  bottle: [16, 24, ({ r }) => { r(0, 14, 16, 10, "#a56d3d"); r(0, 14, 16, 2, "#c98f52"); r(4, 4, 8, 10, "#6fae5a"); r(6, 0, 4, 4, "#fff8ea"); r(5, 7, 6, 4, "#fff8ea"); }],
  "weighing scales": [16, 24, ({ r }) => { r(0, 14, 16, 10, "#a56d3d"); r(0, 14, 16, 2, "#c98f52"); r(7, 2, 2, 12, "#8a8da0"); r(1, 3, 14, 1, "#8a8da0"); r(0, 8, 6, 2, "#ffc629"); r(10, 8, 6, 2, "#ffc629"); r(2, 4, 1, 4, "#8a8da0"); r(13, 4, 1, 4, "#8a8da0"); }],
  chair: [14, 22, ({ r }) => { r(1, 0, 12, 11, "#c98f52"); r(3, 2, 8, 7, "#8d5a32"); r(0, 11, 14, 4, "#d9245f"); r(1, 15, 2, 7, "#7a4a2f"); r(11, 15, 2, 7, "#7a4a2f"); }],
  fan: [16, 28, ({ r, o }) => { o(7, 8, 7, 7, "#5bb0c9"); o(7, 8, 5, 5, "#e6f6fa"); r(6, 2, 2, 12, "#35508c"); r(2, 7, 11, 2, "#35508c"); o(7, 8, 1, 1, "#ffc629"); r(6, 16, 3, 9, "#46507a"); r(2, 25, 11, 3, "#46507a"); }],
  book: [16, 18, ({ r }) => { r(0, 8, 16, 10, "#a56d3d"); r(0, 8, 16, 2, "#c98f52"); r(2, 3, 6, 6, "#fff8ea"); r(8, 3, 6, 6, "#f3e3c4"); r(7, 3, 2, 6, "#d9245f"); }],
  bell: [14, 34, ({ r, o }) => { r(6, 0, 2, 16, "#8d5a32"); r(3, 16, 8, 3, "#ffc629"); r(2, 19, 10, 8, "#ffc629"); r(0, 26, 14, 3, "#d79f12"); o(6, 31, 1, 1, "#b98a2c"); r(4, 20, 2, 6, "#fff0bd"); }],
  "oil lamp": [32, 34, ({ r, o }) => { r(4, 20, 24, 14, "#f07d2b"); r(4, 20, 24, 3, "#ffc629"); o(15, 12, 9, 8, "#ffe9a8"); r(9, 15, 14, 4, "#c8553d"); r(11, 13, 10, 2, "#e58a6e"); r(15, 5, 3, 8, "#ffb02e"); r(16, 3, 1, 5, "#fff8ea"); }],
  flowers: [15, 20, ({ r, o }) => { r(3, 11, 9, 9, "#2f6fb5"); for (const [x, y] of [[3, 7], [7, 3], [11, 7], [7, 9]]) { o(x, y, 2, 2, "#f28a2e"); r(x, y, 1, 1, "#ffc629"); } }],
  mat: [32, 14, ({ r }) => { r(0, 0, 32, 14, "#2f8f83"); r(2, 2, 28, 10, "#ffc629"); r(4, 4, 24, 6, "#d9245f"); for (let x = 6; x < 27; x += 5) r(x, 6, 2, 2, "#fff8ea"); }],
  "blessed food": [16, 20, ({ r, o }) => { r(0, 10, 16, 10, "#a56d3d"); r(1, 8, 14, 3, "#d9dbe4"); o(5, 6, 2, 2, "#ffb02e"); o(10, 6, 2, 2, "#ffb02e"); o(7, 3, 2, 2, "#ffb02e"); }],
  shoes: [14, 10, ({ r }) => { r(0, 4, 6, 5, "#7a4a2f"); r(8, 3, 6, 5, "#7a4a2f"); r(1, 4, 3, 2, INK); r(9, 3, 3, 2, INK); }],
  screen: [96, 26, ({ r }) => { r(0, 0, 96, 26, "#d9245f"); r(8, 1, 80, 23, "#e8f6ff"); r(8, 15, 80, 9, "#f0a58a"); r(40, 8, 14, 8, "#ffd35c"); r(14, 18, 18, 6, "#6d2a3f"); r(62, 16, 20, 8, "#6d2a3f"); for (let y = 0; y < 26; y += 4) { r(2, y, 2, 4, "#a3154a"); r(92, y, 2, 4, "#a3154a"); } }],
  camera: [16, 28, ({ r, o }) => { r(1, 5, 11, 9, "#46507a"); r(12, 7, 4, 5, "#8a8da0"); o(4, 3, 2, 2, "#8a8da0"); o(9, 3, 2, 2, "#8a8da0"); r(3, 14, 2, 13, "#7a4a2f"); r(8, 14, 2, 13, "#7a4a2f"); }],
  chairs: [32, 20, ({ r }) => { for (const x of [0, 17]) { r(x, 0, 14, 12, "#d9245f"); r(x + 2, 2, 10, 7, "#f0638f"); r(x, 12, 14, 5, "#a3154a"); r(x + 1, 17, 2, 3, INK); r(x + 11, 17, 2, 3, INK); } }],
  light: [16, 32, ({ r }) => { r(2, 0, 12, 9, "#46507a"); r(4, 9, 8, 3, "#ffe08a"); r(7, 9, 2, 22, "#8a8da0"); r(3, 29, 10, 3, "#46507a"); }],
  corn: [15, 22, ({ r, o }) => { r(2, 9, 11, 13, "#e4483f"); for (let x = 3; x < 13; x += 4) r(x, 9, 2, 13, "#fff8ea"); for (const [x, y] of [[4, 6], [8, 4], [11, 7], [7, 7]]) o(x, y, 2, 2, "#ffe9a8"); }],
  star: [15, 26, ({ r }) => { [1, 3, 5, 15, 11, 9, 11, 7, 3].forEach((w, i) => r(7.5 - w / 2, i * 1.4, w, 2, "#ffc629")); r(6, 14, 3, 9, "#d79f12"); r(2, 23, 11, 3, "#8d5a32"); }],
};
export const itemArt = (item: Item): Img => itemPictures.get(item.hi)!;
const itemPictures = new Map<string, Img>(ROOMS.flatMap((room) => room.items).map((i) => { const [w, h, draw] = DRAW[i.gloss]; return [i.hi, outlined(make(w, h, draw))]; }));

/** The empty room: floor, walls, and a mat at the door. */
export const roomArt: Record<string, Img> = Object.fromEntries(ROOMS.map((room: Room) => [room.id, make(ROOM_W * T + 8, ROOM_H * T + 14, ({ r }) => {
  const w = ROOM_W * T, h = ROOM_H * T, [floor, line] = room.floor, [wall, trim] = room.wall;
  r(0, 0, w + 8, h + 14, INK); r(4, 4, w, h, floor); for (let y = 36; y < h; y += 8) { r(4, y + 3, w, 1, line); for (let x = (y / 8) % 2 ? 4 : 20; x < w; x += 32) r(x, y - 4, 1, 8, line); }
  r(4, 4, w, 30, wall); for (let i = 0; i < 26; i++) r(8 + rnd() * (w - 12), 7 + rnd() * 18, 4, 1, shade(wall, -10)); r(4, 29, w, 5, trim); r(4, 34, w, 2, "rgba(43,27,58,.25)"); r(4, 4, w, 3, trim);
  r(w / 2 - 12, h - 6, 32, 10, "#7a3b2e"); r(w / 2 - 10, h - 4, 28, 6, "#ffc629"); r(w / 2 - 8, h - 3, 24, 4, "#d9245f"); r(w / 2 - 14, h + 4, 36, 10, "#5f3823");
})]));
