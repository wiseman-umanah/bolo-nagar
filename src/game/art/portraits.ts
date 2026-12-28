import { LOOKS } from "./people";
import { INK, type Img, make, shade } from "./raster";

export type Mood = "idle" | "listen" | "think" | "happy" | "doubt";

export function portrait(id: string, mood: Mood = "idle", open = 0): Img {
  if (id === "cow") return cowFace(mood, open);
  const L = LOOKS[id];
  return make(48, 48, ({ r, o }) => {
    const dy = mood === "happy" ? -1 : 0, bg = ({ nani: "#f28a2e", kamla: "#f7cf57", raju: "#6fb7a8", verma: "#a8d8e4", salim: "#e8c26a", pinky: "#8ecae6", dada: "#d98a6a", yadav: "#7fb7d8", meena: "#f3a0b0", bunty: "#ffc629", harpal: "#8ecae6", kishan: "#f0c08a", gupta: "#e88c5a", stranger_f: "#f3c55b", stranger_m: "#8fd0b5" } as Record<string, string>)[id] || "#8ecae6";
    r(0, 0, 48, 48, bg); for (let i = 0; i < 48; i += 8) r(i, (i / 8) % 2 ? 0 : 4, 4, 44, shade(bg, 10));
    const Y = (n: number) => n + dy + (L.kid ? 3 : 0);
    if (L.style === "veil") { o(24, Y(20), 18, 18, INK); o(24, Y(20), 17, 17, L.veil!); r(7, Y(20), 35, 28, L.veil!); }
    if (L.style === "bun") { o(24, Y(4), 7, 5, INK); o(24, Y(4), 6, 4, L.hair); for (let i = 0; i < 5; i++) r(18 + i * 3, Y(1 + Math.abs(2 - i)), 2, 2, "#fff"); }
    if (L.style === "pigtails") for (const x of [6, 42]) { o(x, Y(22), 5, 8, INK); o(x, Y(22), 4, 7, L.hair); r(x - 2, Y(14), 5, 3, L.ribbon!); }
    // shoulders
    o(24, 50, 20, 12, INK); o(24, 50, 19, 11, L.top); r(20, Y(33), 9, 8, shade(L.skin)); r(19, 39, 11, 2, L.trim);
    if (L.sash) for (let i = 0; i < 10; i++) r(33 - i * 2, 38 + i, 8, 1, i % 3 === 1 ? shade(L.sash) : L.sash);
    if (L.scarf) { r(13, 38, 23, 3, L.scarf); r(15, 41, 5, 7, shade(L.scarf)); }
    // head
    o(24, Y(21), 15, 16, INK); r(8, Y(20), 3, 6, INK); r(38, Y(20), 3, 6, INK); r(9, Y(21), 2, 4, L.skin); r(38, Y(21), 2, 4, L.skin);
    o(24, Y(21), 14, 15, L.skin); r(13, Y(26), 4, 2, shade(L.skin, 24)); r(32, Y(26), 4, 2, shade(L.skin, 24));
    if (!["bald", "turban", "cap", "veil"].includes(L.style)) {
      for (let y = 6; y <= 13; y++) { const h = Math.round(14 * Math.sqrt(1 - ((y - 21) ** 2) / 236)); r(24 - h, Y(y), h * 2 + 1, 1, L.hair); }
      if (L.style === "bun") for (let i = 0; i < 6; i++) r(23 - i, Y(13 - i), 3 + i * 2, 1, i > 3 ? L.hair : L.skin);
      r(10, Y(13), 3, 7, L.hair); r(36, Y(13), 3, 7, L.hair);
    }
    if (L.style === "bald") { r(9, Y(15), 3, 8, L.hair); r(37, Y(15), 3, 8, L.hair); r(17, Y(8), 6, 1, shade(L.skin, 30)); }
    if (L.style === "veil") { r(12, Y(7), 25, 4, L.hair); r(10, Y(11), 5, 4, L.hair); r(34, Y(11), 5, 4, L.hair); r(12, Y(5), 25, 2, L.trim); }
    if (L.style === "cap") { r(12, Y(3), 25, 8, INK); r(13, Y(4), 23, 7, L.cap!); for (let i = 14; i < 36; i += 4) r(i, Y(8), 2, 1, L.trim); r(10, Y(11), 3, 6, L.hair); r(36, Y(11), 3, 6, L.hair); }
    if (L.style === "turban") { o(24, Y(8), 19, 8, INK); o(24, Y(8), 18, 7, L.turban!); for (let i = 0; i < 3; i++) r(9 + i * 5, Y(11 - i * 3), 30 - i * 9, 1, shade(L.turban!)); r(22, Y(3), 5, 6, "#ffd35c"); r(23, Y(4), 3, 3, "#e4483f"); }
    // face
    const brow = L.white ? "#f1eee6" : L.style === "bun" ? "#9a95a8" : INK, up = mood === "doubt" ? 3 : mood === "listen" ? 1 : 0;
    r(15, Y(16 - (mood === "listen" ? 1 : 0)), 6, 1, brow); r(28, Y(16 - up), 6, 1, brow);
    if (mood === "happy") for (const x of [15, 28]) { r(x + 1, Y(20), 4, 1, INK); r(x, Y(21), 1, 2, INK); r(x + 5, Y(21), 1, 2, INK); }
    else { const lx = mood === "think" ? 1 : 0, ly = mood === "think" ? -1 : 0; for (const x of [16, 29]) { r(x, Y(19), 5, 5, "#fff"); r(x + 1 + lx, Y(20 + ly), 3, 4, INK); r(x + 1 + lx, Y(20 + ly), 1, 1, "#fff"); } }
    if (L.glasses) for (const x of [13, 27]) { r(x + 1, Y(17), 8, 1, INK); r(x + 1, Y(25), 8, 1, INK); r(x, Y(18), 1, 7, INK); r(x + 9, Y(18), 1, 7, INK); }
    if (L.glasses) r(23, Y(20), 4, 1, INK);
    if (L.bindi) r(23, Y(14), 3, 3, "#e4483f");
    r(24, Y(24), 2, 3, shade(L.skin, -38)); if (L.bindi) r(26, Y(26), 1, 1, "#ffd35c");
    if (L.beard) { const b = L.white ? "#f1eee6" : L.hair; for (let y = 27; y <= 37; y++) { const h = Math.round(14 * Math.sqrt(Math.max(0, 1 - ((y - 21) ** 2) / 262))); r(24 - h, Y(y), h * 2 + 1, 1, b); } r(11, Y(22), 2, 6, b); r(36, Y(22), 2, 6, b); r(18, Y(27), 13, 2, shade(L.white ? "#f1eee6" : "#2f1d33", L.white ? -26 : 22)); }
    if (L.tache) { r(17, Y(27), 15, 2, L.hair); r(16, Y(28), 2, 2, L.hair); r(31, Y(28), 2, 2, L.hair); }
    const my = 31;
    if (open) { r(20, Y(my - 1), 9, 1 + open * 2, "#6d1230"); if (open > 1) r(22, Y(my + 2), 5, 1, "#e66a78"); }
    else if (mood === "happy") { r(18, Y(my - 1), 13, 1, INK); r(19, Y(my), 11, 3, "#6d1230"); r(20, Y(my), 9, 1, "#fff"); }
    else if (mood === "doubt" || mood === "think") { r(21, Y(my + 1), 7, 1, INK); r(28, Y(my), 2, 1, INK); }
    else { r(20, Y(my + 1), 9, 1, INK); r(19, Y(my), 1, 1, INK); r(29, Y(my), 1, 1, INK); }
    if (mood === "listen") { r(41, Y(27), 6, 24, INK); r(42, Y(27), 4, 24, L.skin); o(42, Y(21), 5, 8, INK); o(42, Y(21), 4, 7, L.skin); r(40, Y(17), 1, 8, shade(L.skin)); }
  });
}
function cowFace(mood: Mood, open: number): Img {
  return make(48, 48, ({ r, o }) => {
    r(0, 0, 48, 48, "#8ecae6"); r(0, 34, 48, 14, "#8dbd57");
    r(8, 2, 3, 9, "#e8d9b5"); r(37, 2, 3, 9, "#e8d9b5"); r(10, 8, 5, 3, "#e8d9b5"); r(33, 8, 5, 3, "#e8d9b5");
    o(6, 18, 6, 4, INK); o(42, 18, 6, 4, INK); o(6, 18, 5, 3, "#f0b9a8"); o(42, 18, 5, 3, "#f0b9a8");
    o(24, 23, 14, 18, INK); o(24, 23, 13, 17, "#fffaf0"); o(16, 17, 5, 7, "#a5683f");
    r(23, 9, 3, 5, "#e4483f"); r(15, 18, 4, mood === "happy" ? 1 : 5, INK); r(30, 18, 4, mood === "happy" ? 1 : 5, INK); if (mood !== "happy") { r(15, 18, 1, 1, "#fff"); r(30, 18, 1, 1, "#fff"); }
    o(24, 35, 13, 8, INK); o(24, 35, 12, 7, "#f0b9a8"); r(18, 32, 3, 3, INK); r(28, 32, 3, 3, INK); r(19, 38, 11, open ? 4 : 1, open ? "#6d1230" : INK);
    for (let i = 0; i < 10; i++) r(8 + i * 3.4, 43 + Math.round(2 * Math.sin(i / 3)), 3, 3, i % 2 ? "#ffb02e" : "#f07d2b");
  });
}

