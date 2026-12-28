import { INK, type Img, flip, make, outlined, shade } from "./raster";

export type Dir = "down" | "up" | "left" | "right";
export type Sheet = Record<Dir, Img[]>;
export interface Look {
  skin: string; hair: string; top: string; trim: string; bottom: string;
  style: "short" | "braid" | "bun" | "veil" | "bald" | "cap" | "pigtails" | "turban";
  bag?: string; sash?: string; scarf?: string; veil?: string; cap?: string; ribbon?: string; turban?: string;
  skirt?: 1; glasses?: 1; bindi?: 1; tache?: 1; beard?: 1; white?: 1; kid?: 1; woman?: 1;
}

export const LOOKS: Record<string, Look> = {
  boy: { skin: "#b9784b", hair: "#2f1d33", top: "#e4483f", trim: "#ffd35c", bottom: "#35508c", style: "short", bag: "#f2a63b" },
  girl: { skin: "#b9784b", hair: "#2f1d33", top: "#f5b92e", trim: "#d9245f", bottom: "#2f8f83", style: "braid", sash: "#d9245f" },
  nani: { skin: "#c98553", hair: "#dcd9e6", top: "#d9245f", trim: "#ffc629", bottom: "#d9245f", style: "bun", skirt: 1, sash: "#ffc629", glasses: 1, bindi: 1 },
  kamla: { skin: "#a5683f", hair: "#3a2338", top: "#2f8f4e", trim: "#ffd35c", bottom: "#2f8f4e", style: "veil", veil: "#3fae62", skirt: 1, sash: "#f28a2e", bindi: 1 },
  raju: { skin: "#a5683f", hair: "#2f1d33", top: "#f6f1e4", trim: "#d64b3a", bottom: "#7a5a9c", style: "short", tache: 1, scarf: "#d64b3a" },
  verma: { skin: "#c98f5f", hair: "#8d8796", top: "#ffffff", trim: "#5bb0c9", bottom: "#52607a", style: "bald", glasses: 1, tache: 1 },
  salim: { skin: "#ab7046", hair: "#2f1d33", top: "#c29a5b", trim: "#8a6a38", bottom: "#c29a5b", style: "cap", cap: "#fff8e6", beard: 1 },
  pinky: { skin: "#b9784b", hair: "#2f1d33", top: "#ff8fb0", trim: "#fff", bottom: "#ff8fb0", style: "pigtails", skirt: 1, kid: 1, ribbon: "#e4483f" },
  dada: { skin: "#b87d50", hair: "#f1eee6", top: "#fff4dc", trim: "#e0b56a", bottom: "#fff4dc", style: "turban", turban: "#f07d2b", beard: 1, white: 1 },
    yadav: { skin: "#a5683f", hair: "#2f1d33", top: "#c9a46a", trim: "#7a4a2f", bottom: "#c9a46a", style: "cap", cap: "#8a6a38", tache: 1 },
  meena: { skin: "#b9784b", hair: "#2f1d33", top: "#35508c", trim: "#ffd35c", bottom: "#35508c", style: "braid", skirt: 1, sash: "#6fa0d8", bindi: 1, glasses: 1 },
  bunty: { skin: "#c98f5f", hair: "#5a2f4f", top: "#8a3fa0", trim: "#ffd35c", bottom: "#2b1b3a", style: "short", scarf: "#ffc629", glasses: 1, beard: 1 },
  harpal: { skin: "#a5683f", hair: "#d9d3c4", top: "#6fae5a", trim: "#3f7d3a", bottom: "#fff4dc", style: "turban", turban: "#d9245f", beard: 1, white: 1 },
  kishan: { skin: "#8f5836", hair: "#2f1d33", top: "#5bb0c9", trim: "#fff4dc", bottom: "#fff4dc", style: "short", scarf: "#e4483f", tache: 1 },
  gupta: { skin: "#c98f5f", hair: "#8d8796", top: "#ffe7b0", trim: "#f28a2e", bottom: "#ffffff", style: "bald", tache: 1, bindi: 1 },
};

function person(L: Look, dir: "down" | "up" | "right", frame: number): Img {
  const base = make(16, 24, ({ r }) => {
    const k = L.kid ? 3 : 0, hy = k, step = frame === 1 ? 1 : frame === 2 ? -1 : 0, bob = frame ? 1 : 0;
    const side = dir === "right", back = dir === "up", y = (n: number) => n + hy + (n < 17 ? bob : 0);
    // legs or skirt
    if (L.skirt) {
      r(4, 15 + k, 8, 7 - k, L.bottom); r(3, 18 + Math.min(k, 1), 10, 4 - Math.min(k, 1), L.bottom); r(3, 21, 10, 1, L.trim);
      r(5 + (step > 0 ? 0 : 1), 22, 2, 1, L.skin); r(9 - (step < 0 ? 0 : 1), 22, 2, 1, L.skin);
    } else if (side) {
      r(6 + step * 2, 17, 3, 5, L.bottom); r(7 - step * 2, 17, 3, 5, L.bottom); r(6 + step * 2, 22, 4, 1, INK); r(7 - step * 2, 22, 4, 1, INK);
    } else {
      r(5, 17, 3, step > 0 ? 4 : 5, L.bottom); r(8, 17, 3, step < 0 ? 4 : 5, L.bottom); r(5, step > 0 ? 21 : 22, 3, 1, INK); r(8, step < 0 ? 21 : 22, 3, 1, INK);
    }
    // body
    r(4, y(10), 8, 8 - k, L.top); r(4, y(16) - k, 8, 1, L.trim);
    if (side) { r(7, y(11), 2, 5 - k, shade(L.top)); r(7 + step, y(15) - k, 2, 2, L.skin); }
    else { r(3, y(11), 2, 4, shade(L.top)); r(11, y(11), 2, 4, shade(L.top)); r(3, y(15) - k, 2, 1, L.skin); r(11, y(15) - k, 2, 1, L.skin); }
    if (L.sash) { if (back) r(4, y(10), 3, 8 - k, L.sash); else for (let i = 0; i < 7 - k; i++) r(9 - i, y(10 + i), 3, 1, L.sash); }
    if (L.bag) { if (back) { r(5, y(10), 6, 6, L.bag); r(6, y(12), 4, 1, shade(L.bag)); } else if (side) r(2, y(10), 3, 6, L.bag); else { r(5, y(10), 1, 6, L.bag); r(10, y(10), 1, 6, L.bag); } }
    if (L.scarf) { r(4, y(10), 8, 1, L.scarf); if (!back) r(5, y(11), 2, 4, L.scarf); }
    // head
    r(4, y(2), 8, 8, L.skin); r(3, y(4), 10, 5, L.skin);
    if (back) { if (L.style !== "bald") { r(3, y(1), 10, 7, L.hair); r(4, y(0), 8, 1, L.hair); } else r(3, y(6), 10, 2, L.hair); }
    else if (L.style !== "bald") { r(4, y(0), 8, 1, L.hair); r(3, y(1), 10, 2, L.hair); if (side) { r(3, y(3), 4, 4, L.hair); r(3, y(7), 2, 1, L.hair); } else { r(3, y(3), 1, 3, L.hair); r(12, y(3), 1, 3, L.hair); r(4, y(3), 3, 1, L.hair); } }
    else { r(3, y(4), 1, 3, L.hair); if (!side) r(12, y(4), 1, 3, L.hair); }
    if (L.style === "bun") { r(side ? 1 : 6, y(side ? 1 : -1), side ? 3 : 4, side ? 3 : 1, L.hair); if (back) r(6, y(2), 4, 3, "#fff"); }
    if (L.style === "braid") { if (back) { r(7, y(8), 2, 6, L.hair); r(7, y(14), 2, 1, "#d9245f"); } else if (side) r(3, y(7), 2, 6, L.hair); else r(12, y(6), 1, 6, L.hair); }
    if (L.style === "pigtails") { if (side) { r(1, y(4), 2, 4, L.hair); r(2, y(3), 1, 1, L.ribbon!); } else { r(1, y(4), 2, 4, L.hair); r(13, y(4), 2, 4, L.hair); r(2, y(3), 1, 1, L.ribbon!); r(13, y(3), 1, 1, L.ribbon!); } }
    if (L.style === "veil") { r(3, y(0), 10, 2, L.veil!); r(2, y(1), 2, 9, L.veil!); if (!side) r(12, y(1), 2, 9, L.veil!); if (back) r(3, y(1), 10, 9, L.veil!); }
    if (L.style === "cap") { r(4, y(-1), 8, 2, L.cap!); r(3, y(1), 10, 1, L.cap!); }
    if (L.style === "turban") { r(4, y(-1), 8, 1, L.turban!); r(2, y(0), 12, 3, L.turban!); r(3, y(2), 10, 1, shade(L.turban!)); if (!back) r(side ? 9 : 7, y(0), 2, 2, "#ffd35c"); }
    if (!back) {
      const ex = side ? [10] : [5, 10];
      ex.forEach((x) => r(x, y(5), 1, 2, INK));
      if (L.glasses) ex.forEach((x) => { r(x - 1, y(4), 3, 1, "#574a66"); r(x - 1, y(7), 3, 1, "#574a66"); });
      if (L.beard) { r(side ? 7 : 4, y(8), side ? 5 : 8, 2, L.white ? "#f1eee6" : L.hair); }
      if (L.tache) r(side ? 9 : 6, y(8), side ? 3 : 4, 1, L.hair);
      if (L.bindi) r(side ? 10 : 7, y(3), side ? 1 : 2, 1, "#e4483f");
      if (!L.beard && !L.tache) r(side ? 10 : 7, y(8), side ? 1 : 2, 1, "#8c3f35");
    }
  });
  return outlined(base);
}

const sheets = new Map<string, Sheet>();
export function sheetFor(look: Look): Sheet {
  const right = [0, 1, 2].map((f) => person(look, "right", f));
  return { down: [0, 1, 2].map((f) => person(look, "down", f)), up: [0, 1, 2].map((f) => person(look, "up", f)), right, left: right.map(flip) };
}
export function sheet(id: string): Sheet {
  if (!sheets.has(id)) sheets.set(id, sheetFor(LOOKS[id]));
  return sheets.get(id)!;
}

/** Dresses the crowd. */
export function randomLook(rand: () => number): Look {
  const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)];
  const cloth = ["#e4483f", "#f28a2e", "#ffc629", "#2f8f83", "#35508c", "#8a3fa0", "#d9245f", "#6fae5a", "#5bb0c9", "#fff4dc"], woman = rand() < 0.5, top = pick(cloth);
  const base = { skin: pick(["#c98f5f", "#b9784b", "#a5683f", "#8f5836"]), hair: pick(["#2f1d33", "#2f1d33", "#3a2338", "#8d8796"]), top, trim: pick(["#ffd35c", "#fff4dc", "#d9245f"]) };
  if (woman) { const veil = pick(cloth); return { ...base, woman: 1, bottom: rand() < 0.6 ? top : pick(cloth), style: pick(["braid", "bun", "veil"] as const), veil, skirt: 1, sash: pick(cloth), bindi: rand() < 0.6 ? 1 : undefined, glasses: rand() < 0.2 ? 1 : undefined }; }
  return { ...base, bottom: pick(["#35508c", "#52607a", "#fff4dc", "#7a4a2f"]), style: pick(["short", "short", "cap", "turban", "bald"] as const), cap: pick(["#fff8ea", "#35508c"]), turban: pick(cloth), tache: rand() < 0.4 ? 1 : undefined, beard: rand() < 0.25 ? 1 : undefined, glasses: rand() < 0.2 ? 1 : undefined, scarf: rand() < 0.25 ? pick(cloth) : undefined };
}
