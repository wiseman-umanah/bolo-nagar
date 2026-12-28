import { ROOMS, ROOM_H, ROOM_ROW, ROOM_W, type Item, type Room } from "@/data/rooms";
import { named } from "@/lib/lingo";
import { say, sounds, tone } from "@/lib/voice";
import { fadeThrough, phaseOf, sleep, useGame } from "@/store/game";
import { T, block } from "../world/map";
import { type Prompt, player, trail } from "./sim";

for (const room of ROOMS) {
  block(room.col, ROOM_ROW + 2, ROOM_W, ROOM_H - 2, 0);
  for (const i of room.items) if (!i.wall && i.gloss !== "mat") block(room.col + i.x, ROOM_ROW + i.y, i.w, i.h);
}
export const currentRoom = (): Room | null => { const id = useGame.getState().room; return id ? ROOMS.find((r) => r.id === id)! : null; };
export const roomOrigin = (room: Room) => ({ x: room.col * T, y: ROOM_ROW * T });
const place = (x: number, y: number, dir: "up" | "down") => { Object.assign(player, { x, y, dir, route: [], then: null, moving: false, vx: 0, vy: 0 }); trail.length = 0; };

function goIn(room: Room) {
  if (useGame.getState().stars) return useGame.getState().notify("Not while the Inspector is after you");
  tone([196, 147], { gap: 0.09, len: 0.12 }); fadeThrough(() => { useGame.getState().set({ room: room.id, area: null }); const o = roomOrigin(room); place(o.x + (ROOM_W * T) / 2, o.y + (ROOM_H - 1) * T + 4, "up"); });
}
function goOut(room: Room) { tone([147, 196], { gap: 0.09, len: 0.12 }); fadeThrough(() => { useGame.getState().set({ room: null }); place(room.door.x, room.door.y * T + 13, "down"); }); }

/** Doors you can open from the street. */
export const doorPrompts = (): (Prompt & { d: number })[] => ROOMS.map((room) => ({ d: Math.hypot(room.door.x - player.x, room.door.y * T + 10 - player.y) + 2, x: room.door.x, y: room.door.y * T - 34, label: "Go inside", act: () => goIn(room) })).filter((p) => p.d < 24);

function look(room: Room, thing: Item) {
  const item = { ...thing, ...named(thing.hi, thing.roman, thing.gloss) };
  const g = useGame.getState(), key = `${room.id}.${item.gloss}`, fresh = !g.seen.includes(key); g.learn({ hi: item.hi, roman: item.roman, gloss: item.gloss }, false);
  if (item.bell) tone([880, 1320, 1760], { type: "sine", gap: 0.02, vol: 0.06, len: 1.6 }); else sounds.blip();
  void say(item.hi, g.kid).catch(() => {});
  if (item.bed && (g.finished || phaseOf(g.minutes) === "night")) return sleep();
  if (!fresh) return g.notify(`${item.hi} · ${item.roman} · ${item.gloss}`);
  const seen = [...g.seen, key], found = room.items.filter((i) => seen.includes(`${room.id}.${i.gloss}`)).length, all = found === room.items.length;
  g.set({ seen, money: useGame.getState().money + (all ? 30 : 0) }); if (all) sounds.win(); g.notify(all ? `${item.hi} · ${item.roman}. You know the whole room! +₹30` : `${item.hi} · ${item.roman} · ${item.gloss}  (${found} of ${room.items.length})`); useGame.getState().save();
}
/** What you can do inside: leave, or learn the name of something. */
export function roomPrompt(room: Room): Prompt | null {
  const o = roomOrigin(room), g = useGame.getState();
  const options = room.items.map((i) => { const x = o.x + (i.x + i.w / 2) * T, y = o.y + (i.wall ? 2 : i.y + i.h) * T, dx = Math.max(0, Math.abs(player.x - x) - (i.w * T) / 2), dy = Math.max(0, player.y - y, y - i.h * T - player.y), known = g.seen.includes(`${room.id}.${i.gloss}`); return { d: Math.hypot(dx, dy) + (known ? 4 : 0), x, y: y - (i.wall ? 24 : i.h * T + 14), label: i.bed && (g.finished || phaseOf(g.minutes) === "night") ? "Sleep" : known ? `Look at ${named(i.hi, i.roman, i.gloss).roman}` : "What is this?", act: () => look(room, i) }; });
  const exit = { x: o.x + (ROOM_W * T) / 2, y: o.y + ROOM_H * T - 26 }; options.push({ d: Math.hypot(exit.x - player.x, o.y + (ROOM_H - 1) * T + 6 - player.y) + 3, ...exit, label: "Go outside", act: () => goOut(room) });
  options.sort((a, b) => a.d - b.d); return options[0].d < 21 ? options[0] : null;
}
