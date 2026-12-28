import { currentTask, nextBeat, useGame } from "@/store/game";
import { useTalk } from "@/store/talk";
import { INK, type Img } from "../art/raster";
import * as A from "../art/scenery";
import * as V from "../art/vehicles";
import { sheet } from "../art/people";
import { H, T, TOWN, W, lights, things } from "../world/map";
import { groundPicture, mapPicture, ripples } from "../world/paint";
import { HUNT, camera, cars, chaser, cow, crowd, dog, distance, facing, fare, npcs, parked, player, trail, trip, view } from "./sim";
import { ROOM_H, ROOM_W } from "@/data/rooms";
import { itemArt, roomArt } from "../art/rooms";
import { arrival, arrivalFocus } from "./arrival";
import { currentRoom, roomOrigin } from "./rooms";
import { darkness, drawClouds, drawFireflies, drawFireworks, drawRain, tint } from "./sky";

const plainScooter = V.scooter("#e4483f"), policeRide = V.scooter("#fff4dc", sheet("yadav"));
let myRide: { sheet: unknown; art: V.VehicleArt } | null = null;
const calmMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function moveCamera(dt: number, vw: number, vh: number) {
  const room = currentRoom(); if (room) { const o = roomOrigin(room); camera.x = o.x + (ROOM_W * T - vw) / 2; camera.y = o.y + (ROOM_H * T - vh) / 2; return; }
  const g = useGame.getState(), talking = g.talking; let fx = player.x, fy = player.y - 10;
  if (!g.playing) { const a = calmMotion ? 0 : performance.now() / 24000; fx = 60 * T + Math.cos(a) * 420; fy = 46 * T + Math.sin(a) * 300; }
  if (trip.active) { fx = trip.x; fy = trip.y; } if (arrival.active) { const f = arrivalFocus(); fx = f.x; fy = f.y; }
  if (g.vehicle) { fx += player.vx * 0.32; fy += player.vy * 0.26; }
  if (talking) fy += vh * (innerWidth > 860 ? 0.24 : 0.3);
  const cx = Math.max(0, Math.min(W * T - vw, fx - vw / 2)), cy = Math.max(0, Math.min(H * T - vh + (talking ? vh * 0.4 : 0), fy - vh / 2)), k = calmMotion ? 1 : Math.min(1, dt * (g.vehicle || trip.active ? 5 : 7));
  camera.x += (cx - camera.x) * k; camera.y += (cy - camera.y) * k;
}
export function snapCamera() { camera.x = player.x - 200; camera.y = player.y - 120; }

function marker(g: CanvasRenderingContext2D, x: number, y: number, colour: string, t: number) {
  const b = calmMotion ? 0 : Math.round(Math.sin(t * 4) * 1.5); x = Math.round(x); y = Math.round(y) + b;
  g.fillStyle = INK; g.fillRect(x - 4, y - 13, 8, 14); g.fillStyle = colour; g.fillRect(x - 3, y - 12, 6, 12); g.fillStyle = colour === "#d9245f" ? "#fff" : INK; g.fillRect(x - 1, y - 10, 2, 5); g.fillRect(x - 1, y - 4, 2, 2);
}
function arrow(g: CanvasRenderingContext2D, target: { x: number; y: number }, colour: string, ox: number, oy: number, vw: number, vh: number) {
  const mx = target.x - ox, my = target.y - 14 - oy; if (mx > 0 && my > 0 && mx < vw && my < vh) return;
  const a = Math.atan2(my - vh / 2, mx - vw / 2), R = Math.min((vw / 2 - 18) / Math.abs(Math.cos(a) || 1e-6), (vh / 2 - 18) / Math.abs(Math.sin(a) || 1e-6));
  g.save(); g.translate(Math.round(ox + vw / 2 + Math.cos(a) * R), Math.round(oy + vh / 2 + Math.sin(a) * R)); g.rotate(Math.round(a / (Math.PI / 4)) * (Math.PI / 4));
  for (const [d, c] of [[0, INK], [1, colour]] as [number, string][]) { g.fillStyle = c; for (let i = 0; i < 9 - d * 2; i++) g.fillRect(-6 + d + i, -(8 - d - i), 1, (8 - d - i) * 2); } g.restore();
}
/** Seconds you have been looking for Nani's house without a hint. */
let searchFrom = 0;
function lostSince() { const s = useGame.getState(); if (s.seen.includes("home") || s.day > 1) return 999; searchFrom ||= performance.now(); return (performance.now() - searchFrom) / 1000; }
/** The person the main story points to, or the taxi passenger to collect. */
export function mainTarget() { if (fare.goal) return fare.goal; if (useGame.getState().taxi) return null; const task = currentTask(); return task ? npcs.find((n) => n.id === task.npc) ?? null : null; }

function bigWheel(g: CanvasRenderingContext2D, t: number, night: number) {
  const cx = 47 * T, cy = 14 * T - 4, R = 44, spin = calmMotion ? 0 : t * 0.22, line = (x1: number, y1: number, x2: number, y2: number, c: string) => { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)); g.fillStyle = c; for (let i = 0; i <= n; i += 1.5) g.fillRect(Math.round(x1 + ((x2 - x1) * i) / n), Math.round(y1 + ((y2 - y1) * i) / n), 2, 2); };
  const pts = Array.from({ length: 10 }, (_, i) => { const a = spin + (i * Math.PI) / 5; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R] as const; });
  pts.forEach(([x, y], i) => { line(cx, cy, x, y, "#8a8da0"); const [nx, ny] = pts[(i + 1) % 10]; line(x, y, nx, ny, "#46507a"); });
  pts.forEach(([x, y], i) => { const c = ["#d9245f", "#ffc629", "#2f8f83", "#f07d2b", "#5bb0c9"][i % 5], X = Math.round(x) - 6, Y = Math.round(y); g.fillStyle = INK; g.fillRect(X - 1, Y - 1, 14, 13); g.fillStyle = c; g.fillRect(X, Y, 12, 11); g.fillStyle = night > 0.4 ? "#ffe9a8" : "#fff8ea"; g.fillRect(X + 2, Y + 3, 8, 4); });
  g.fillStyle = "#ffc629"; g.fillRect(cx - 3, cy - 3, 7, 7);
}
export const trainAt = (t: number) => ((t + 18) % 48) * 78 - 520;

/** The inside of a building. */
function drawRoom(g: CanvasRenderingContext2D, t: number, vw: number, vh: number) {
  const room = currentRoom()!, o = roomOrigin(room), ox = Math.round(camera.x), oy = Math.round(camera.y);
  g.setTransform(camera.zoom, 0, 0, camera.zoom, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = "#1d1229"; g.fillRect(0, 0, vw, vh); g.translate(-ox, -oy); g.drawImage(roomArt[room.id], o.x - 4, o.y - 4);
  const list: [number, () => void][] = room.items.map((i) => { const im = itemArt(i), x = Math.round(o.x + (i.x + i.w / 2) * T - im.width / 2), base = o.y + (i.y + i.h) * T; return [i.wall || i.gloss === "mat" ? o.y : base, () => g.drawImage(im, x, i.wall ? o.y + 4 : base - im.height)]; });
  const f = player.moving ? [1, 0, 2, 0][Math.floor(player.t * 8) % 4] : 0, im = player.sheet[player.dir][f];
  list.push([player.y, () => { g.fillStyle = "rgba(43,27,58,.22)"; g.fillRect(Math.round(player.x - 6), Math.round(player.y - 1), 12, 3); g.drawImage(im, Math.round(player.x - im.width / 2), Math.round(player.y - im.height + 2)); }]);
  list.sort((a, b) => a[0] - b[0]).forEach(([, d]) => d());
  const seen = useGame.getState().seen; for (const i of room.items) if (!seen.includes(`${room.id}.${i.gloss}`)) { const x = Math.round(o.x + (i.x + i.w / 2) * T), y = Math.round(o.y + (i.wall ? 1.9 : i.y) * T - (i.wall ? 0 : 12) + (calmMotion ? 0 : Math.sin(t * 4 + i.x) * 1.5)); g.fillStyle = INK; g.fillRect(x - 3, y - 3, 6, 6); g.fillStyle = "#ffc629"; g.fillRect(x - 2, y - 2, 4, 4); }
  placePrompt(ox, oy);
}
/** Moves the yellow label, and names the big phone button. */
function placePrompt(ox: number, oy: number) {
  const talking = useTalk.getState().npc, thumb = view.actionEl, el = view.promptEl, p = talking ? null : view.near;
  if (thumb) { const label = p?.label ?? ""; if (thumb.dataset.label !== label) { thumb.dataset.label = label; thumb.dataset.idle = String(!label); thumb.textContent = label.includes("Ask him") ? "Ask" : label === "What is this?" ? "Look" : label === "Go inside" ? "Enter" : label === "Go outside" ? "Leave" : label.split(" ")[0] || "Talk"; thumb.setAttribute("aria-label", label || "Nothing nearby"); } }
  if (!el) return; if (!p) { el.hidden = true; return; } const k = camera.zoom / devicePixelRatio;
  el.hidden = false; if (el.dataset.label !== p.label) { el.dataset.label = p.label; el.lastChild!.textContent = p.label; } el.style.left = Math.max(120, Math.min(innerWidth - 120, (p.x - ox) * k)) + "px"; el.style.top = Math.max(60, (p.y - oy) * k - 10) + "px";
}

export function draw(g: CanvasRenderingContext2D, t: number, dt: number, vw: number, vh: number) {
  if (currentRoom()) return drawRoom(g, t, vw, vh);
  const s = useGame.getState(), ox = Math.round(camera.x), oy = Math.round(camera.y), night = darkness(s.minutes);
  g.setTransform(camera.zoom, 0, 0, camera.zoom, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = "#3d6b2c"; g.fillRect(0, 0, vw, vh); g.translate(-ox, -oy);
  const sw = Math.min(vw + 1, W * T - ox), sh = Math.min(vh + 1, H * T - oy); if (sw > 0 && sh > 0) g.drawImage(groundPicture, ox, oy, sw, sh, ox, oy, sw, sh);
  g.fillStyle = "#8fd3dc"; for (const [x, y, p] of ripples) if (x > ox - 8 && x < ox + vw && y > oy && y < oy + vh) g.fillRect(x, y + (p % 3), calmMotion ? 5 : 3 + Math.round(3 * Math.abs(Math.sin(t * 0.9 + p))), 1);

  const list: [number, () => void][] = [], seen = (x: number, y: number, pad = 40) => x > ox - pad && x < ox + vw + pad && y > oy - pad && y < oy + vh + pad;
  const shadow = (x: number, y: number, w: number) => { g.fillStyle = "rgba(43,27,58,.22)"; g.fillRect(Math.round(x - w / 2), Math.round(y - 1), w, 3); };
  const stand = (im: Img, x: number, y: number, w = 12) => { shadow(x, y, w); g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height + 2)); };
  const ride = (im: Img, x: number, y: number) => { g.fillStyle = "rgba(43,27,58,.25)"; g.fillRect(Math.round(x - im.width / 2 + 2), Math.round(y + 1), im.width - 4, 4); g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height + 5)); };
  const step = (w: { moving: boolean; t: number }) => (w.moving ? [1, 0, 2, 0][Math.floor(w.t * 8) % 4] : 0);
  for (const th of things) if (th.x < ox + vw + 4 && th.x + th.img.width > ox && th.y < oy + vh && th.base > oy) list.push([th.base, () => g.drawImage(th.img, th.x, th.y)]);

  for (const n of npcs) {
    if (!seen(n.x, n.y) || (n.id === "yadav" && chaser.active)) continue;
    const close = distance(n, player) < 44; n.dir = close ? facing(n.x, n.y, player.x, player.y) : "down"; const bob = !calmMotion && (t + n.x) % 1.6 < 0.8 ? 0 : 1, im = n.sheet![n.dir][0];
    list.push([n.y, () => { shadow(n.x, n.y, 12); g.drawImage(im, 0, 0, im.width, 18, Math.round(n.x - 9), Math.round(n.y - 24) + bob, im.width, 18); g.drawImage(im, 0, 18, im.width, 8, Math.round(n.x - 9), Math.round(n.y - 6), im.width, 8); }]);
  }
  for (const p of crowd) if (seen(p.x, p.y)) list.push([p.y, () => stand(p.sheet[p.dir][step(p)], p.x, p.y)]);
  for (const c of cars) if (seen(c.x, c.y, 60) && !(arrival.active && Math.hypot(c.x - arrival.x, c.y - arrival.y) < 110)) list.push([c.y + 4, () => ride(c.art[c.dir], c.x, c.y)]);
  for (const p of parked) if (seen(p.x, p.y)) list.push([p.y, () => ride(p.kind === "auto" ? V.auto[p.dir] : plainScooter[p.dir], p.x, p.y)]);
  if (arrival.active && !arrival.busGone) list.push([arrival.y + 5, () => ride(V.bus[arrival.dir], arrival.x, arrival.y + (arrival.speed > 8 && Math.floor(t * 12) % 2 ? 1 : 0))]);
  if (s.playing && !trip.active && (!arrival.active || arrival.playerOut)) {
    if (s.vehicle === "scooter") { if (myRide?.sheet !== player.sheet) myRide = { sheet: player.sheet, art: V.scooter("#e4483f", player.sheet) }; const art = myRide!.art; list.push([player.y + 3, () => ride(art[player.dir], player.x, player.y)]); }
    else if (s.vehicle === "auto") list.push([player.y + 3, () => ride(V.auto[player.dir], player.x, player.y + (player.moving && Math.floor(t * 14) % 2 ? 1 : 0))]);
    else list.push([player.y, () => stand(player.sheet[player.dir][step(player)], player.x, player.y)]);
  }
  if (trip.active) { const im = trip.by === "boat" ? V.boat : V.auto[trip.dir]; list.push([trip.y + 6, () => (trip.by === "boat" ? g.drawImage(im, Math.round(trip.x - 26), Math.round(trip.y - 14 + Math.sin(t * 3))) : ride(im, trip.x, trip.y))]); }
  if (chaser.active) list.push([chaser.y + 3, () => { ride(policeRide[chaser.dir], chaser.x, chaser.y); g.fillStyle = Math.floor(t * 6) % 2 ? "#ff3b5c" : "#4aa8ff"; g.fillRect(Math.round(chaser.x) - 3, Math.round(chaser.y) - 34, 6, 3); }]);
  list.push([dog.y, () => { shadow(dog.x, dog.y, 13); g.drawImage((dog.left ? A.dogLeft : A.dog)[dog.moving ? Math.floor(dog.t * 9) % 2 : calmMotion ? 0 : Math.floor(t * 3) % 2], Math.round(dog.x - 9), Math.round(dog.y - 13)); }]);
  list.push([cow.y, () => { shadow(cow.x, cow.y, 26); g.drawImage(A.cow[cow.walking ? Math.floor(t * 5) % 2 : 0], Math.round(cow.x - 18), Math.round(cow.y - 24)); }]);
  const buffalo = (x: number, y: number, f: number) => { shadow(x, y, 26); g.drawImage(A.buffalo[f], Math.round(x - 18), Math.round(y - 24)); };
  if (s.hunting.includes("ball") && !s.items.includes("ball")) list.push([HUNT.ball.y, () => g.drawImage(A.ball, HUNT.ball.x - 4, HUNT.ball.y - 8)]);
  if (s.hunting.includes("buffalo")) { if (!s.items.includes("buffalo")) list.push([HUNT.buffalo.y, () => buffalo(HUNT.buffalo.x, HUNT.buffalo.y, 0)]); else if (!s.vehicle) { const [bx, by] = trail[0] ?? [player.x - 20, player.y]; list.push([by - 1, () => buffalo(bx, by, player.moving ? Math.floor(t * 5) % 2 : 0)]); } }
  if (!(trip.active && trip.by === "boat")) list.push([80 * T + 10, () => g.drawImage(V.boat, 66 * T - 2, 79 * T + Math.round(Math.sin(t * 2)))]);
  for (let i = 0; i < 2; i++) { const a = t * 0.13 + i * 3; list.push([82 * T, () => g.drawImage(V.swan, Math.round(108 * T + Math.cos(a) * 120), Math.round(81.5 * T + Math.sin(a) * 45))]); }
  const tx = trainAt(t); if (oy < 8 * T && tx < ox + vw && tx + V.train.width > ox) list.push([7 * T, () => g.drawImage(V.train, Math.round(tx), 7 * T - 36)]);
  if (seen(47 * T, 14 * T, 90)) list.push([17 * T - 1, () => bigWheel(g, t, night)]);
  list.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());

  const bx = TOWN.x * T, by = TOWN.y * T;
  if (seen(bx + 340, by + 200, 300)) {
    g.fillStyle = "rgba(255,255,255,.75)"; if (!calmMotion) for (let i = 0; i < 3; i++) { const p = (t * 0.7 + i / 3) % 1; g.fillRect(bx + 369 + Math.round(Math.sin(p * 6 + i) * 2), by + 192 - Math.round(p * 16), 2, 2); }
    for (const [x1, x2] of [[212, 334], [330, 456]]) for (let x = x1, i = 0; x < x2; x += 9, i++) { const y = by + 214 + Math.round(9 * Math.sin((Math.PI * (x - x1)) / (x2 - x1))); g.fillStyle = INK; g.fillRect(bx + x, y, 9, 1); g.fillStyle = ["#d9245f", "#ffc629", "#2f8f83", "#f07d2b", "#fff8ea"][i % 5]; g.fillRect(bx + x + 1, y + 1, 6, 3); g.fillRect(bx + x + 2, y + 4, 4, 2); g.fillRect(bx + x + 3, y + 6, 2, 1); }
  }
  drawClouds(g, t, night);

  /* light */
  const [r, gg, b] = tint(s.minutes); if (r + gg + b < 764) { g.globalCompositeOperation = "multiply"; g.fillStyle = `rgb(${r},${gg},${b})`; g.fillRect(ox, oy, vw + 1, vh + 1); g.globalCompositeOperation = "source-over"; }
  if (night > 0.05) {
    g.globalAlpha = night; for (const th of things) if (th.glow && th.x < ox + vw + 4 && th.x + th.img.width > ox && th.y < oy + vh && th.base > oy) g.drawImage(th.glow, th.x, th.y); g.globalAlpha = 1;
    g.globalCompositeOperation = "lighter";
    const pool = (x: number, y: number, R0: number, power = 1) => { for (const [k, a] of [[1, 0.09], [0.66, 0.11], [0.33, 0.16]]) { g.fillStyle = `rgba(255,170,70,${a * night * power})`; const R = Math.round((R0 * k) / 4) * 4; for (let j = -R; j < R; j += 4) { const half = Math.round(Math.sqrt(R * R - j * j) / 4) * 4; g.fillRect(Math.round(x - half), Math.round(y + j), half * 2, 4); } } };
    for (const l of lights) if (seen(l.x, l.y, l.r)) pool(l.x, l.y, l.r);
    const beam = (x: number, y: number, dir: string) => { const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir]!; for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(255,236,170,${(0.2 - i * 0.026) * night})`; const d = 18 + i * 8, w = 10 + i * 5; g.fillRect(Math.round(x + dx * d - (dx ? 4 : w / 2)), Math.round(y - 5 + dy * d - (dy ? 4 : w / 2)), dx ? 8 : w, dy ? 8 : w); } };
    for (const c of cars) if (seen(c.x, c.y, 80)) beam(c.x, c.y, c.dir); if (s.vehicle) beam(player.x, player.y, player.dir); if (trip.active && trip.by === "auto") beam(trip.x, trip.y, trip.dir);
    g.globalCompositeOperation = "source-over"; drawFireflies(g, t, vw, vh);
  }
  if (s.owned.includes("lights") && seen(bx + 340, by + 200, 300)) for (let i = 0; i < 27; i++) { const x = bx + 212 + i * 9, y = by + 206 + Math.round(5 * Math.sin(((i % 13) / 13) * Math.PI)), on = calmMotion || (i + Math.floor(t * 2)) % 3; g.fillStyle = INK; g.fillRect(x, y, 9, 1); g.fillStyle = on ? ["#ffc629", "#ff6f9f", "#8ff0ff"][i % 3] : "#a08aa8"; g.fillRect(x + 3, y + 1, 3, 4); }
  if (s.raining) drawRain(g, t, vw, vh);
  if (s.finished && night > 0.6 && !calmMotion) drawFireworks(g, t, dt, vw, vh);

  /* speech bubbles and markers */
  const now = performance.now();
  for (const p of crowd) if (p.bubble && p.bubble.until > now && seen(p.x, p.y)) {
    g.font = '700 9px BalooIndia, "Noto Sans Devanagari", sans-serif'; const w1 = g.measureText(p.bubble.text).width; g.font = "500 7px Baloo, sans-serif"; const w = Math.ceil(Math.max(w1, g.measureText(p.bubble.sub).width)) + 10, x = Math.round(p.x - w / 2), y = Math.round(p.y - 52);
    g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, 25); g.fillRect(p.x - 2, y + 23, 5, 4); g.fillStyle = "#fff8ea"; g.fillRect(x, y, w, 23); g.fillStyle = INK; g.textAlign = "center"; g.font = '700 9px BalooIndia, "Noto Sans Devanagari", sans-serif'; g.fillText(p.bubble.text, p.x, y + 11); g.fillStyle = "#6a5878"; g.font = "500 7px Baloo, sans-serif"; g.fillText(p.bubble.sub, p.x, y + 19); g.textAlign = "left";
  }
  if (s.playing && !s.talking && !trip.active && !arrival.active) {
    const main = mainTarget();
    if (!s.taxi) for (const n of npcs) { const has = nextBeat(n.id); if (has || n === main) marker(g, n.x, n.y - 28, n === main ? "#d9245f" : "#ffc629", t); }
    if (cow.blocking && nextBeat("cow")) marker(g, cow.x, cow.y - 27, "#ffc629", t);
    if (fare.goal) marker(g, fare.goal.x, fare.goal.y - 28, "#5bb0c9", t);
    if (main && !(lostSince() < 30)) arrow(g, main, fare.goal ? "#5bb0c9" : "#d9245f", ox, oy, vw, vh);
    if (chaser.active) arrow(g, chaser, "#4aa8ff", ox, oy, vw, vh);
  }
  placePrompt(ox, oy);
}

/* ---------- maps ---------- */
/** Dots shown on both maps. */
export function drawDots(g: CanvasRenderingContext2D, toX: (x: number) => number, toY: (y: number) => number, size: number) {
  const dot = (p: { x: number; y: number }, c: string, r = size) => { const x = Math.round(toX(p.x / T)), y = Math.round(toY(p.y / T)); g.fillStyle = INK; g.fillRect(x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const main = mainTarget(), s = useGame.getState();
  if (!s.taxi) for (const n of npcs) if (n !== main && nextBeat(n.id)) dot(n, "#ffc629");
  for (const p of parked) if (p.kind === "scooter" || s.autoLent) { const im = p.kind === "auto" ? V.auto.right : plainScooter.right, w = size * 5 + 6, h = Math.round((w * im.height) / im.width), x = Math.round(toX(p.x / T) - w / 2), y = Math.round(toY(p.y / T) - h / 2); g.fillStyle = "#fff8ea"; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.drawImage(im, x, y, w, h); }
  if (main) dot(main, fare.goal ? "#5bb0c9" : "#d9245f", size + 1); if (chaser.active) dot(chaser, "#4aa8ff", size + 1); dot(trip.active ? trip : player, "#fff", size + 1);
}
export function drawMinimap() {
  const c = view.minimap; if (!c) return; const g = c.getContext("2d")!, w = c.width, h = c.height, me = trip.active ? trip : player, k = 2.6, cx = me.x / T, cy = me.y / T; g.imageSmoothingEnabled = false;
  g.fillStyle = "#3d6b2c"; g.fillRect(0, 0, w, h); g.drawImage(mapPicture, w / 2 - cx * k, h / 2 - cy * k, W * k, H * k);
  const toX = (x: number) => w / 2 + (x - cx) * k, toY = (y: number) => h / 2 + (y - cy) * k; g.fillStyle = "rgba(43,27,58,.55)"; for (const th of things) if (th.img.width > 70) { const bw = Math.round(th.img.width / T); g.fillRect(toX(th.x / T), toY(th.base / T - 4), bw * k, 4 * k); }
  drawDots(g, (x) => Math.max(4, Math.min(w - 4, toX(x))), (y) => Math.max(4, Math.min(h - 4, toY(y))), 2);
}
