import { PHRASES } from "@/data/phrases";
import { line } from "@/lib/lingo";
import { say, sounds, tone } from "@/lib/voice";
import { fadeThrough, useGame } from "@/store/game";
import type { Dir } from "../art/people";
import { T } from "../world/map";
import { camera, player, trail } from "./sim";

/* The opening movie: a country bus crosses the river at sunrise, turns into town, and drops you at the stop. */
const LANE_Y = 25 * T, LANE_X = 31 * T, STOP_ROW = 61, STOP_Y = (STOP_ROW + 2) * T + 2, START_X = 83 * T, KERB = 33.5 * T, SPEED = 158;
type Shot = "drive" | "stop" | "walk" | "leave" | "message";
export const arrival = { active: false, shot: "drive" as Shot, t: 0, x: 0, y: 0, dir: "left" as Dir, speed: 0, playerOut: false, busGone: false };
let from = 0;

const show = (patch: Partial<NonNullable<ReturnType<typeof useGame.getState>["cutscene"]>>) => { const c = useGame.getState().cutscene; if (c) useGame.getState().set({ cutscene: { ...c, ...patch } }); };
const next = (shot: Shot) => { arrival.shot = shot; arrival.t = 0; };

export function startArrival() {
  Object.assign(arrival, { active: true, shot: "drive", t: 0, x: START_X, y: LANE_Y, dir: "left", speed: SPEED, playerOut: false, busGone: false });
  Object.assign(player, { x: KERB, y: STOP_ROW * T + 13, dir: "down", route: [], then: null }); trail.length = 0; from = useGame.getState().minutes;
  camera.x = START_X - 420; camera.y = LANE_Y - 130; useGame.getState().set({ cutscene: { title: false, caption: null, message: false }, minutes: 6 * 60 + 20 });
}
/** Straight to Nani's message. */
export function skipArrival() { if (!arrival.active || arrival.shot === "message") return; fadeThrough(() => { Object.assign(arrival, { playerOut: true, busGone: true }); Object.assign(player, { x: KERB, y: STOP_ROW * T + 13, moving: false, dir: "down" }); next("message"); show({ title: false, caption: null, message: true }); }); }
export function endArrival() { arrival.active = false; const g = useGame.getState(); g.set({ cutscene: null, minutes: Math.max(from, 7 * 60) }); g.notify("Find Nani's house. It's pink, with a green door"); g.save(); }

export function updateArrival(dt: number) {
  const a = arrival, before = a.t; a.t += dt; const at = (when: number) => before < when && a.t >= when;
  if (a.shot === "drive") {
    if (at(0.9)) show({ title: true }); if (at(4.9)) show({ title: false });
    const west = a.x > LANE_X, left = west ? a.x - LANE_X + (STOP_Y - LANE_Y) : STOP_Y - a.y; a.speed = Math.min(SPEED, 16 + left * 1.5); const step = a.speed * dt;
    if (west) { a.dir = "left"; a.x = Math.max(LANE_X, a.x - step); } else { a.dir = "down"; a.y = Math.min(STOP_Y, a.y + step); }
    useGame.getState().set({ minutes: 6 * 60 + 20 + Math.min(40, a.t * 5) });
    if (a.y >= STOP_Y - 0.5) { next("stop"); sounds.horn(); }
  } else if (a.shot === "stop") {
    if (at(0.5)) { show({ caption: line(PHRASES.arrived) }); void say(line(PHRASES.arrived)[0], "salim").catch(() => {}); tone([120, 90], { type: "sawtooth", gap: 0.05, len: 0.35, vol: 0.02 }); }
    if (a.t > 2.1) { a.playerOut = true; Object.assign(player, { x: LANE_X + 17, y: STOP_ROW * T + 13, dir: "right", moving: true }); next("walk"); }
  } else if (a.shot === "walk") {
    player.t += dt; player.x = Math.min(KERB, player.x + 34 * dt); if (player.x >= KERB) { player.moving = false; player.dir = "down"; } if (a.t > 1.8) { show({ caption: null }); a.speed = 0; sounds.horn(); next("leave"); }
  } else if (a.shot === "leave") {
    a.speed += 90 * dt; a.y += a.speed * dt; if (at(0.5)) player.dir = "left"; if (at(1.6)) player.dir = "right";
    if (a.t > 2.7) { a.busGone = true; tone([880, 1175], { type: "sine", gap: 0.12, len: 0.25, vol: 0.06 }); next("message"); show({ message: true }); }
  }
}
/** Where the camera looks during the movie. */
export function arrivalFocus() { const a = arrival; return a.shot === "drive" || a.shot === "stop" ? { x: a.x - (a.dir === "left" ? 46 : -14), y: a.y + (a.dir === "down" ? 24 : -8) } : { x: player.x + (a.shot === "message" ? 26 : 4), y: player.y - 10 }; }
