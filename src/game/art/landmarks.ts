import { INK, type Img, make, outlined, shade } from "./raster";

/** A landmark and the parts of it that light up after dark. */
export interface Landmark { img: Img; glow?: Img }

export const station: Landmark = (() => {
  const W = 250, H = 104;
  const windows = [14, 38, 62, 166, 190, 214];
  const img = outlined(make(W, H, ({ r, o }) => {
    r(0, 34, W, 70, "#c8553d"); for (let y = 38; y < 100; y += 6) for (let x = (y / 6) % 2 ? 0 : 6; x < W; x += 14) r(x, y, 6, 1, "#b0452f"); r(0, 30, W, 6, "#fff4dc"); r(0, 98, W, 6, "#8f3a28");
    for (let x = 0; x < W; x += 12) r(x, 26, 7, 5, "#fff4dc");
    r(88, 12, 72, 92, "#d9664a"); r(86, 10, 76, 6, "#fff4dc"); r(112, 0, 24, 12, "#fff4dc"); r(120, -2, 8, 4, "#d9245f"); o(124, 28, 10, 10, INK); o(124, 28, 8, 8, "#fff8ea"); r(124, 22, 1, 7, INK); r(124, 28, 5, 1, INK);
    for (const x of windows) { r(x - 2, 50, 20, 36, "#fff4dc"); o(x + 7, 56, 7, 6, "#4d6d9a"); r(x, 56, 15, 28, "#4d6d9a"); r(x + 7, 50, 1, 34, "#fff4dc"); r(x, 68, 15, 1, "#fff4dc"); }
    r(102, 52, 46, 52, "#fff4dc"); o(124, 62, 19, 9, INK); r(105, 62, 39, 42, INK); r(110, 66, 13, 38, "#7a3b2e"); r(126, 66, 13, 38, "#7a3b2e"); r(94, 42, 62, 8, "#ffc629"); for (let i = 0; i < 7; i++) r(100 + i * 8, 44, 5, 4, INK);
  }));
  return { img, glow: make(W + 2, H + 2, ({ r }) => { for (const x of windows) { r(x + 1, 58, 7, 11, "#ffd877"); r(x + 9, 58, 7, 11, "#ffd877"); r(x + 1, 70, 7, 15, "#ffd877"); r(x + 9, 70, 7, 15, "#ffd877"); } r(118, 24, 14, 10, "rgba(255,240,190,.9)"); r(125, 23, 1, 7, INK); r(125, 29, 5, 1, INK); }) };
})();

export const cinema: Landmark = (() => {
  const W = 204, H = 124;
  const bulbs = ({ r }: { r: (x: number, y: number, w: number, h: number, c: string) => void }, c: string) => { for (let x = 22; x < 184; x += 8) { r(x, 47, 3, 3, c); r(x, 73, 3, 3, c); } };
  const img = outlined(make(W, H, (pen) => {
    const { r, o } = pen;
    r(0, 34, W, 90, "#8a3fa0"); r(0, 34, W, 5, "#ffc629"); r(0, 118, W, 6, "#5f2b70"); for (const x of [6, 186]) { r(x, 12, 14, 112, "#d9245f"); r(x, 12, 14, 4, "#ffc629"); for (let y = 24; y < 110; y += 12) r(x + 4, y, 6, 6, "#ffc629"); }
    r(60, 0, 84, 36, "#d9245f"); r(58, 0, 88, 4, "#ffc629"); for (let i = 0; i < 9; i++) { const w = [1, 3, 5, 19, 13, 9, 11, 7, 3][i]; r(102 - w / 2, 9 + i * 2, w, 2, "#ffc629"); }
    r(18, 44, 168, 34, INK); r(24, 51, 156, 21, "#fff8ea"); for (let i = 0; i < 9; i++) { r(32 + i * 16, 56, 10, 3, i % 3 ? "#d9245f" : INK); r(32 + i * 16, 62, 12, 3, i % 2 ? INK : "#8a3fa0"); } bulbs(pen, "#b98a2c");
    for (const [x, a, b] of [[28, "#2f8f83", "#ffc629"], [146, "#f07d2b", "#35508c"]] as [number, string, string][]) { r(x, 84, 30, 32, "#ffc629"); r(x + 2, 86, 26, 28, a); o(x + 14, 98, 6, 7, "#c98553"); r(x + 9, 90, 12, 4, INK); r(x + 6, 106, 17, 8, b); }
    r(74, 84, 56, 40, INK); for (const x of [78, 92, 106, 118]) { r(x, 88, 10, 36, "#a8d8e4"); r(x + 7, 104, 2, 6, "#ffc629"); }
  }));
  return { img, glow: make(W + 2, H + 2, (pen) => { pen.g.translate(1, 1); bulbs(pen, "#fff3b0"); for (const x of [78, 92, 106, 118]) pen.r(x, 88, 10, 30, "#ffd877"); pen.r(24, 51, 156, 21, "rgba(255,240,190,.55)"); for (const x of [6, 186]) for (let y = 24; y < 110; y += 12) pen.r(x + 4, y, 6, 6, "#fff3b0"); }) };
})();

export const police: Landmark = (() => {
  const W = 110, H = 96;
  const img = outlined(make(W, H, ({ r, o }) => {
    r(0, 26, W, 70, "#f1e3bf"); r(0, 22, W, 6, "#35508c"); for (let x = 0; x < W; x += 10) r(x, 18, 6, 5, "#35508c"); r(0, 62, W, 5, "#d64b3a"); r(0, 90, W, 6, "#35508c");
    r(20, 32, 70, 16, "#35508c"); o(54, 39, 6, 6, "#ffc629"); o(54, 39, 3, 3, "#35508c"); r(26, 38, 18, 3, "#fff"); r(65, 38, 18, 3, "#fff"); r(47, 0, 2, 22, INK); r(49, 1, 16, 4, "#f07d2b"); r(49, 5, 16, 4, "#fff"); r(49, 9, 16, 4, "#3f9a48");
    r(42, 58, 26, 38, INK); r(45, 61, 20, 35, "#46507a"); for (const x of [10, 80]) { r(x, 56, 20, 22, INK); r(x + 2, 58, 16, 18, "#4d6d9a"); for (let i = 0; i < 4; i++) r(x + 4 + i * 4, 58, 1, 18, INK); }
  }));
  return { img, glow: make(W + 2, H + 2, ({ r }) => { for (const x of [10, 80]) for (let i = 0; i < 4; i++) r(x + 3 + i * 4, 59, 3, 18, "#ffd877"); r(49, 34, 12, 12, "rgba(255,230,120,.8)"); }) };
})();

export const fort: Landmark = { img: outlined(make(222, 112, ({ r, o }) => {
  const stone = "#d99a5b", dark = "#b87840", light = "#ebb67a";
  r(10, 44, 202, 68, stone); for (let y = 52; y < 108; y += 8) for (let x = (y / 8) % 2 ? 12 : 20; x < 206; x += 18) r(x, y, 8, 1, dark); for (let x = 10; x < 210; x += 12) { r(x, 36, 8, 9, stone); r(x, 36, 8, 1, light); }
  for (const x of [0, 188]) { r(x, 26, 34, 86, light); r(x + 28, 26, 6, 86, stone); for (let i = 0; i < 4; i++) r(x + i * 9, 19, 6, 8, light); r(x + 13, 40, 7, 12, INK); r(x + 13, 70, 7, 12, INK); o(x + 16, 10, 11, 8, "#fff4dc"); r(x + 15, -1, 3, 5, "#ffc629"); r(x + 7, 16, 2, 6, stone); r(x + 24, 16, 2, 6, stone); }
  r(76, 18, 70, 94, light); r(72, 14, 78, 6, dark); for (let i = 0; i < 7; i++) r(74 + i * 11, 7, 7, 8, light); o(110, 62, 24, 20, INK); r(86, 62, 49, 50, INK); r(90, 66, 19, 46, "#7a3b2e"); r(112, 66, 19, 46, "#7a3b2e"); for (const x of [92, 101, 114, 123]) for (let y = 70; y < 108; y += 9) r(x, y, 3, 3, "#ffc629"); for (const x of [80, 138]) o(x, 34, 4, 4, "#d9245f");
})) };

export const hut = outlined(make(94, 84, ({ r, o }) => {
  for (let i = 0; i < 38; i++) { const w = 34 + i * 1.6; r(46 - w / 2, i, w, 1, i % 4 === 3 ? "#b88a3e" : i % 2 ? "#d9ae5a" : "#e8c26a"); } for (let x = 0; x < 92; x += 5) r(x, 37, 3, 4, "#b88a3e");
  r(6, 40, 82, 44, "#c98a5e"); r(6, 78, 82, 6, "#8d5a32"); r(36, 50, 22, 34, INK); r(38, 52, 18, 32, "#7a4a2f"); for (const x of [18, 74]) { o(x, 58, 6, 6, INK); o(x, 58, 4, 4, "#4d3550"); } for (let i = 0; i < 9; i++) { r(10 + i * 9, 72, 2, 2, "#fff8ea"); r(12 + i * 9, 70, 2, 2, "#fff8ea"); }
}));

export const tent = (a: string, b: string): Img => outlined(make(48, 44, ({ r }) => { r(23, 0, 2, 6, INK); r(25, 0, 8, 4, b); for (let y = 0; y < 18; y++) for (let s = 0; s < 6; s++) { const w = (6 + y * 2.3) / 6; r(24 - w * 3 + s * w, 5 + y, w + 1, 1, s % 2 ? a : b); } for (let s = 0; s < 6; s++) r(2 + s * 7.4, 23, 8, 20, s % 2 ? shade(a, -14) : shade(b, -14)); r(18, 27, 12, 16, INK); }));
export const wheelBase = outlined(make(60, 52, ({ r }) => { for (let i = 0; i < 48; i++) { r(28 - i * 0.55, i, 4, 1, "#46507a"); r(28 + i * 0.55, i, 4, 1, "#46507a"); } r(0, 46, 60, 6, "#d9245f"); r(0, 46, 60, 2, "#ffc629"); }));
export const gate = (colour: string): Img => outlined(make(68, 52, ({ r, o }) => { r(0, 10, 8, 42, colour); r(60, 10, 8, 42, colour); r(0, 0, 68, 14, colour); r(3, 3, 62, 8, "#fff8ea"); for (let i = 0; i < 6; i++) r(8 + i * 9, 5, 6, 4, i % 2 ? "#d9245f" : INK); for (let i = 0; i < 11; i++) o(6 + i * 5.6, 16 + Math.round(3 * Math.sin((i / 10) * Math.PI)), 1, 1, i % 2 ? "#ffb02e" : "#f07d2b"); }));
export const waterTower = outlined(make(40, 70, ({ r, o }) => { for (const x of [6, 17, 30]) r(x, 26, 3, 44, "#8a8da0"); r(6, 44, 27, 2, "#6d7088"); r(6, 58, 27, 2, "#6d7088"); o(19, 16, 18, 12, "#b9bcc9"); r(1, 14, 37, 5, "#5bb0c9"); r(8, 2, 22, 3, "#8a8da0"); }));
export const billboard = (bg: string, face: string): Img => outlined(make(62, 52, ({ r, o }) => { r(12, 32, 3, 20, "#46507a"); r(46, 32, 3, 20, "#46507a"); r(0, 0, 62, 34, "#fff8ea"); r(2, 2, 58, 30, bg); o(16, 18, 9, 10, "#c98553"); r(8, 6, 17, 6, INK); r(12, 17, 3, 2, INK); r(18, 17, 3, 2, INK); r(12, 23, 8, 2, "#8c3f35"); r(32, 8, 24, 5, face); r(32, 16, 18, 3, "#fff8ea"); r(32, 22, 22, 3, "#fff8ea"); }));
export const haystack = outlined(make(28, 24, ({ r, o }) => { o(13, 13, 13, 11, "#e8c26a"); r(0, 14, 27, 10, "#e8c26a"); for (let i = 0; i < 10; i++) r(2 + ((i * 7) % 23), 6 + ((i * 5) % 16), 4, 1, "#b88a3e"); }));
export const crop = (stem: string, top: string): Img => make(16, 20, ({ r }) => { for (let i = 0; i < 5; i++) { const x = 1 + i * 3, y = i % 2 ? 3 : 0; r(x, y + 4, 1, 15 - y, stem); r(x - 1, y + 7, 1, 3, stem); r(x - 1, y, 3, 5, top); r(x, y + 1, 1, 2, "#fff0bd"); } });
export const teaBush = outlined(make(15, 11, ({ r, o }) => { o(7, 6, 7, 4, "#3f8a45"); o(7, 4, 6, 3, "#5fae58"); r(4, 3, 2, 1, "#9ed67f"); r(9, 4, 2, 1, "#9ed67f"); }));
export const stump = outlined(make(5, 17, ({ r }) => { r(0, 0, 1, 16, "#fff8ea"); r(2, 0, 1, 16, "#fff8ea"); r(4, 0, 1, 16, "#fff8ea"); }));
export const steps = make(96, 200, ({ r }) => { for (let i = 0; i < 12; i++) { r(i * 8, 0, 8, 200, i % 2 ? "#d8b98c" : "#e8cfa6"); r(i * 8 + 7, 0, 1, 200, "#a98a5e"); } for (let y = 20; y < 200; y += 40) r(0, y, 96, 1, "#c3a273"); });
export const busStop = outlined(make(62, 44, ({ r, o }) => { r(3, 8, 3, 36, "#46507a"); r(52, 8, 3, 36, "#46507a"); r(0, 4, 58, 6, "#d9245f"); r(0, 4, 58, 2, "#ffc629"); r(6, 12, 46, 18, "#a8d8e4"); r(6, 12, 46, 2, "#d3eef5"); r(8, 34, 42, 4, "#c98f52"); r(10, 38, 3, 6, "#7a4a2f"); r(45, 38, 3, 6, "#7a4a2f"); r(18, 15, 22, 12, "#fff8ea"); r(21, 18, 16, 5, "#d9245f"); r(23, 19, 4, 2, "#fff8ea"); r(29, 19, 4, 2, "#fff8ea"); o(24, 24, 1, 1, INK); o(33, 24, 1, 1, INK); }));
