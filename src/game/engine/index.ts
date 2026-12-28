import { PHRASES } from "@/data/phrases";
import { line } from "@/lib/lingo";
import { PEOPLE } from "@/data/people";
import { PLACES, placeAt } from "@/data/places";
import { ROOMS } from "@/data/rooms";
import { SHOP } from "@/data/shop";
import { streetTalk } from "@/data/strangers";
import { sounds } from "@/lib/voice";
import { STATIONS, playStation } from "@/lib/radio";
import { nextBeat, useGame } from "@/store/game";
import { closeTalk, goOn, openTalk, startMic, useTalk } from "@/store/talk";
import { stopRecording } from "@/lib/voice";
import * as A from "../art/scenery";
import { sheet } from "../art/people";
import { on } from "../signals";
import { H, T, W, add, solid } from "../world/map";
import { findPath } from "../world/path";
import { arrival, endArrival, skipArrival, startArrival, updateArrival } from "./arrival";
import { currentRoom, doorPrompts, roomPrompt } from "./rooms";
import { drive, getIn, getOut } from "./driving";
import { clearStars, updatePolice } from "./police";
import { draw, drawMinimap, moveCamera, snapCamera } from "./render";
import { HOME, HUNT, type Prompt, camera, cars, company, cow, cowLeaves, crowd, distance, dog, dressStranger, facing, freeSpot, isSolid, JAIL_DOOR, npcs, parkAll, parked, placeCow, player, rememberPlaces, restorePlaces, stick, trail, trip, view } from "./sim";
import { updateClock } from "./sky";
import { startTaxi, stopTaxi, updateTaxi } from "./taxi";
import { updateTraffic } from "./traffic";
import { follow, updateWalkers } from "./walkers";

const DIRS: Record<string, "up" | "down" | "left" | "right"> = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
const placed = new Set<string>();

/* ---------- actions shared by keys and buttons ---------- */
export const actions = {
  horn: () => { sounds.horn(); for (const p of crowd) if (distance(p, player) < 80) { p.dir = facing(player.x, player.y, p.x, p.y); p.wait = 0; } },
  radio: () => { const g = useGame.getState(), station = (g.station + 1) % STATIONS.length; g.set({ station, music: station < STATIONS.length - 1 }); g.notify(STATIONS[station]); },
  getOut: () => getOut(),
  taxi: () => startTaxi(),
  /** A neighbour's kid rides your scooter over to you. */
  callScooter: () => {
    const g = useGame.getState(), mine = parked.find((p) => p.kind === "scooter"); if (!mine || g.vehicle || trip.active || g.room) return;
    if (g.stars) return g.notify("Nobody will bring it while the Inspector is after you");
    if (distance(mine, player) < 90) return g.notify("Your scooter is right here");
    const spot = freeSpot(player.x, player.y); if (!spot) return g.notify("There's no room here. Step into the open");
    Object.assign(mine, spot, { dir: "left" }); sounds.horn(); g.notify("Your scooter is here!"); rememberPlaces();
  },
  toggle: (dialog: "earn" | "map" | "notebook" | "shop" | "controls" | "language") => { const g = useGame.getState(); if (g.talking) return; g.set({ dialog: g.dialog === dialog ? null : dialog }); },
};

function build(id: string) { const item = SHOP.find((i) => i.id === id); if (!item || item.x === undefined || placed.has(id)) return; placed.add(id); add(A[item.id as "rangoli"], item.x, item.y!, item.w, { h: item.h ?? 1, walk: item.walk }); if (isSolid(player.x, player.y)) Object.assign(player, HOME, { route: [] }); }

function startTrip(placeId: string, by: "auto" | "boat") {
  const place = PLACES.find((p) => p.id === placeId)!;
  if (by === "boat") { Object.assign(trip, { active: true, by, x: 66 * T + 10, y: 80 * T, dir: "right", route: [[71 * T, 80 * T]], speed: 24, end: [73 * T, 80 * T + 12] }); return; }
  const index = parked.findIndex((p) => p.kind === "auto"), from = index >= 0 ? parked[index] : { x: 61.5 * T, y: 48 * T };
  const reopen = cow.blocking; if (reopen) placeCow(true);
  const route = (findPath(Math.floor(from.x / T), Math.floor(from.y / T), (x, y) => x === place.x && y === place.y) ?? [[place.x, place.y]]).map(([x, y]): [number, number] => [x * T + 8, y * T + 10]);
  let length = 0; route.forEach(([x, y], i) => { const [px, py] = route[i - 1] ?? [from.x, from.y]; length += Math.hypot(x - px, y - py); });
  if (index >= 0) parked.splice(index, 1); Object.assign(trip, { active: true, by, x: from.x, y: from.y, dir: "right", route, speed: Math.max(190, length / 6), end: [place.x * T + 8, place.y * T + 12] }); sounds.horn();
}
function updateTrip(dt: number) {
  let left = trip.speed * dt;
  while (left > 0 && trip.route.length) { const [x, y] = trip.route[0], d = Math.hypot(x - trip.x, y - trip.y); if (d > 1) trip.dir = facing(trip.x, trip.y, x, y); if (d <= left) { trip.x = x; trip.y = y; trip.route.shift(); left -= d; } else { trip.x += ((x - trip.x) / d) * left; trip.y += ((y - trip.y) / d) * left; left = 0; } }
  if (trip.route.length) return;
  trip.active = false; Object.assign(player, { x: trip.end[0], y: trip.end[1], dir: "down", route: [], then: null }); if (trip.by === "auto") parked.push({ kind: "auto", x: 61.5 * T, y: 48 * T + 12, dir: "right" }); trail.length = 0; if (useGame.getState().dog) Object.assign(dog, { x: player.x - 14, y: player.y });
}

/** You wake up outside the police station, with your vehicle parked beside you. */
function lockUp() {
  const g = useGame.getState(), kind = g.vehicle; if (g.taxi) stopTaxi(); if (kind) parked.push({ kind, x: JAIL_DOOR.x + 34, y: JAIL_DOOR.y + 6, dir: "left" });
  Object.assign(player, JAIL_DOOR, { vx: 0, vy: 0, route: [], then: null, dir: "down" }); trail.length = 0; g.set({ vehicle: null }); sounds.lose(); snapCamera(); rememberPlaces();
}

/* ---------- what E does right now ---------- */
function findNear(): Prompt | null {
  const g = useGame.getState(); if (g.vehicle) return null; const room = currentRoom(); if (room) return roomPrompt(room);
  const options: (Prompt & { d: number })[] = npcs.filter((n) => !(n.id === "yadav" && g.chased)).map((n) => ({ d: distance(n, player), x: n.x, y: n.y - 34, label: `Talk to ${n.name}`, act: () => openTalk(n.id) }));
  options.push({ d: distance(cow, player) - 14, x: cow.x, y: cow.y - 28, label: "Talk to Gauri the cow", act: () => openTalk("cow") });
  for (const id of ["ball", "buffalo"] as const) if (g.hunting.includes(id) && !g.items.includes(id)) options.push({ d: distance(HUNT[id], player) - (id === "buffalo" ? 14 : 0), x: HUNT[id].x, y: HUNT[id].y - (id === "ball" ? 16 : 30), label: id === "ball" ? "Pick up the ball" : "Lead the buffalo home", act: () => { const now = useGame.getState(); now.set({ items: [...now.items, id] }); now.notify(id === "ball" ? "Found it! Take it back to Pinky" : "She's following you. Take her to Harpal ji"); (id === "ball" ? sounds.coin : sounds.moo)(); now.save(); } });
  parked.forEach((p, i) => { const locked = p.kind === "auto" && !g.autoLent; options.push({ d: distance(p, player) + 6, x: p.x, y: p.y - 38, label: p.kind === "scooter" ? "Ride the scooter" : locked ? "Salim's auto. Ask him first" : "Drive the auto", act: () => (locked ? g.notify("Finish Salim's ride first, then he'll lend it to you") : getIn(i)) }); });
  if (!g.dog) options.push({ d: distance(dog, player) + 14, x: dog.x, y: dog.y - 18, label: "Pet the dog", act: () => { g.set({ dog: true }); g.notify("Moti will follow you now"); sounds.coin(); } });
  for (const p of crowd) if (!p.passenger && !p.bubble) options.push({ d: distance(p, player) + 11, x: p.x, y: p.y - 30, label: "Say namaste", act: () => greet(p) });
  options.push(...doorPrompts()); options.sort((a, b) => a.d - b.d); return options[0].d < 37 ? options[0] : null;
}
/** Passers-by stop and stay with you until you walk away. */
function greet(p: (typeof crowd)[number]) { p.dir = facing(p.x, p.y, player.x, player.y); player.dir = facing(player.x, player.y, p.x, p.y); p.bubble = null; company.person = p; openTalk(dressStranger(p), streetTalk()); }
const free = (x: number, y: number) => [[-4, -4], [4, -4], [-4, 1], [4, 1]].every(([a, b]) => !isSolid(x + a, y + b));

/** Starts the city on a canvas. Returns a function that stops it. */
export function startCity(canvas: HTMLCanvasElement): () => void {
  const g = canvas.getContext("2d")!, keys = new Set<string>(), off: (() => void)[] = []; let running = true, sprint = false, pointer: { x: number; y: number } | null = null;
  const listen = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void, target: Window | HTMLElement = window) => { target.addEventListener(type, fn as EventListener); off.push(() => target.removeEventListener(type, fn as EventListener)); };
  const resize = () => { canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio; camera.zoom = Math.max(2, Math.round(Math.max(canvas.width / 430, canvas.height / 260))); };
  resize(); listen("resize", resize);

  /* story → city */
  off.push(on("arrive", startArrival), on("skipArrival", skipArrival), on("endArrival", endArrival));
  const morning = () => { Object.assign(player, HOME, { dir: "up", route: [], then: null, vx: 0, vy: 0 }); trail.length = 0; parkAll(); placeCow(Boolean(nextBeat("cow"))); clearStars(); snapCamera(); if (useGame.getState().dog) Object.assign(dog, { x: player.x + 14, y: player.y + 4 }); };
  off.push(on("ride", ({ place, by }) => startTrip(place, by)), on("cowMoves", cowLeaves), on("newDay", () => { if (useGame.getState().vehicle) useGame.getState().set({ vehicle: null, taxi: null }); morning(); sounds.dawn(); }), on("built", ({ id }) => build(id)), on("caughtOver", ({ forgiven, jailed }) => { clearStars(); if (jailed) lockUp(); if (forgiven) useGame.getState().notify("Inspector Yadav let you go"); }), on("bigNight", () => { const s = useGame.getState(); if (s.minutes < 19.6 * 60 && s.minutes > 5 * 60) s.set({ minutes: 19.6 * 60 }); }));
  useGame.getState().owned.forEach(build); restorePlaces(); placeCow(Boolean(nextBeat("cow")));
  off.push(useGame.subscribe((s, old) => {
    if (old.talking && !s.talking && company.person) { const p = company.person; company.person = null; p.bubble = { text: line(PHRASES.bye)[0], sub: `${line(PHRASES.bye)[1]} See you again!`, until: performance.now() + 1800 }; p.wait = 2; }
    if (s.playing && !old.playing) { player.sheet = sheet(s.kid === "f" ? "girl" : "boy"); snapCamera(); }
    if (s.playing !== old.playing || s.talking !== old.talking || s.station !== old.station || s.music !== old.music || s.dialog !== old.dialog) playStation(s.playing && s.music && !s.talking && s.dialog !== "arcade" ? s.station : null);
  }));

  /* keyboard */
  listen("keydown", (e) => {
    const s = useGame.getState(), t = useTalk.getState(), el = e.target as HTMLElement; if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (s.dialog) { if (!el.closest("input") && ((e.code === "KeyL" && s.dialog === "language") || (e.code === "KeyM" && s.dialog === "map") || (e.code === "KeyC" && s.dialog === "controls") || (e.code === "KeyN" && s.dialog === "notebook") || (e.code === "KeyB" && s.dialog === "shop"))) s.set({ dialog: null }); return; }
    if (t.npc) {
      if (e.code === "Escape") { e.preventDefault(); closeTalk(); return; } if (el.closest("input")) return;
      if (e.code === "Space" && !el.closest("button:not([data-mic])")) { e.preventDefault(); if (!e.repeat) startMic(); }
      else if ((e.code === "Enter" || e.code === "KeyE") && t.passed && !e.repeat && !el.closest("button")) { e.preventDefault(); goOn(); }
      return;
    }
    if (!s.playing || s.cutscene || s.fade || el.closest("input")) return; sprint = e.shiftKey;
    if (DIRS[e.code]) { e.preventDefault(); keys.add(DIRS[e.code]); player.route = []; player.then = null; return; }
    if (e.repeat) return;
    if (["KeyE", "Enter", "Space"].includes(e.code) && !el.closest("button")) { e.preventDefault(); if (s.vehicle) { if (e.code === "Space") actions.horn(); else getOut(); } else view.near?.act(); }
    else if (e.code === "KeyM") actions.toggle("map"); else if (e.code === "KeyC") actions.toggle("controls"); else if (e.code === "KeyN") actions.toggle("notebook"); else if (e.code === "KeyB") actions.toggle("shop"); else if (e.code === "KeyL") actions.toggle("language");
    else if (e.code === "KeyV") actions.callScooter(); else if (e.code === "KeyR") actions.radio(); else if (e.code === "KeyH" && s.vehicle) actions.horn(); else if (e.code === "KeyT" && s.vehicle === "auto") actions.taxi();
  });
  listen("keyup", (e) => { sprint = e.shiftKey; if (DIRS[e.code]) keys.delete(DIRS[e.code]); if (e.code === "Space") stopRecording(); });
  listen("blur", () => { keys.clear(); pointer = null; stick.x = stick.y = 0; stopRecording(); });

  /* mouse and touch: click to walk, hold to steer */
  const toWorld = (e: PointerEvent) => ({ x: (e.clientX * devicePixelRatio) / camera.zoom + camera.x, y: (e.clientY * devicePixelRatio) / camera.zoom + camera.y });
  listen("pointerdown", (event) => {
    const e = event as PointerEvent, s = useGame.getState(); if (!s.playing || s.talking || s.dialog || s.cutscene || s.fade || trip.active) return; (document.activeElement as HTMLElement | null)?.blur?.();
    if (s.vehicle) { pointer = { x: e.clientX, y: e.clientY }; return; }
    const w = toWorld(e), person = npcs.find((n) => Math.abs(n.x - w.x) < 10 && w.y < n.y + 4 && w.y > n.y - 28), onCow = Math.abs(cow.x - w.x) < 18 && w.y < cow.y + 4 && w.y > cow.y - 26, ride = parked.findIndex((p) => Math.abs(p.x - w.x) < 18 && w.y < p.y + 6 && w.y > p.y - 28), tx = Math.floor(w.x / T), ty = Math.floor(w.y / T);
    const target = person ?? (onCow ? cow : ride >= 0 ? parked[ride] : null), goal = target ? (x: number, y: number) => Math.hypot(x * T + 8 - target.x, y * T + 12 - target.y) < 35 : (x: number, y: number) => x === tx && y === ty;
    if (!target && (tx < 0 || ty < 0 || tx >= W || ty >= H || solid[ty][tx])) return;
    const route = findPath(Math.floor(player.x / T), Math.floor(player.y / T), goal); if (!route) return;
    player.route = route.map(([x, y]) => [x * T + 8, y * T + 12]); player.then = person ? () => openTalk(person.id) : onCow ? () => openTalk("cow") : ride >= 0 ? () => { const p = findNear(); p?.act(); } : null; if (!route.length) { player.then?.(); player.then = null; }
  }, canvas);
  listen("pointermove", (e) => { if (pointer) pointer = { x: (e as PointerEvent).clientX, y: (e as PointerEvent).clientY }; }); listen("pointerup", () => { pointer = null; stopRecording(); }); listen("pointercancel", () => { pointer = null; stopRecording(); });

  function movePlayer(dt: number) {
    const s = useGame.getState(); let ix = (keys.has("right") ? 1 : 0) - (keys.has("left") ? 1 : 0), iy = (keys.has("down") ? 1 : 0) - (keys.has("up") ? 1 : 0); if (ix && iy) { ix *= 0.72; iy *= 0.72; }
    const push = Math.hypot(stick.x, stick.y); if (push > 0.14) { ix = stick.x; iy = stick.y; player.route = []; player.then = null; }
    if (s.vehicle) { if (pointer) { const k = camera.zoom / devicePixelRatio, dx = pointer.x - (player.x - camera.x) * k, dy = pointer.y - (player.y - camera.y) * k, d = Math.hypot(dx, dy); if (d > 24) { const f = Math.min(1, d / 130); ix = (dx / d) * f; iy = (dy / d) * f; } } drive(dt, ix, iy); return; }
    const speed = (84 + (s.fast ? 26 : 0) + (s.owned.includes("cycle") ? 26 : 0)) * (sprint || push > 0.93 ? 1.45 : 1) * dt; let dx = ix * speed, dy = iy * speed;
    if (!ix && !iy && player.route.length) { const [tx, ty] = player.route[0], d = Math.hypot(tx - player.x, ty - player.y); if (d <= speed) { player.x = tx; player.y = ty; player.route.shift(); if (!player.route.length && player.then) { const then = player.then; player.then = null; then(); } } else { dx = ((tx - player.x) / d) * speed; dy = ((ty - player.y) / d) * speed; } }
    player.moving = Boolean(dx || dy); if (!player.moving) return; player.dir = facing(0, 0, dx, dy); player.t += dt * (sprint ? 1.4 : 1); if (free(player.x + dx, player.y)) player.x += dx; if (free(player.x, player.y + dy)) player.y += dy; follow();
  }

  listen("pagehide", rememberPlaces); const hide = () => { if (document.hidden) rememberPlaces(); }; document.addEventListener("visibilitychange", hide); off.push(() => document.removeEventListener("visibilitychange", hide));
  let last = performance.now(), mapClock = 0, areaClock = 0, saveClock = 0;
  const frame = (now: number) => {
    if (!running) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; const s = useGame.getState(), live = s.playing && !s.talking && !s.dialog && !s.cutscene && !s.fade; if (s.cutscene && !s.fade) updateArrival(dt);
    if (live) { if (trip.active) updateTrip(dt); else { movePlayer(dt); updateTaxi(dt); updatePolice(dt); } updateClock(dt); view.near = trip.active || useGame.getState().talking ? null : findNear(); } else { if (!arrival.active) player.moving = false; view.near = null; }
    if (!s.room && (!s.dialog || s.dialog === "intro")) { updateWalkers(dt); updateTraffic(dt); }
    const vw = canvas.width / camera.zoom, vh = canvas.height / camera.zoom; moveCamera(dt, vw, vh); draw(g, now / 1000, dt, vw, vh);
    if (now > mapClock) { mapClock = now + 90; drawMinimap(); }
    if (live && now > saveClock) { saveClock = now + 5000; rememberPlaces(); }
    if (live && !s.seen.includes("home") && s.day === 1 && distance(player, npcs[0]) < 96) { useGame.getState().set({ seen: [...s.seen, "home"] }); s.notify("There she is! Go and say hello"); sounds.win(); }
    if (live && !s.room && now > areaClock) { areaClock = now + 400; const at = trip.active ? trip : player, area = placeAt(Math.floor(at.x / T), Math.floor(at.y / T))?.id ?? null; if (area !== s.area && area) { const p = PLACES.find((x) => x.id === area)!; s.learn({ hi: p.hi, roman: p.roman, gloss: p.name.toLowerCase() }, false); } if (area !== s.area) s.set({ area }); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  if (process.env.NEXT_PUBLIC_TEST === "1") Object.assign(window, { __city: { endArrival, useGame, useTalk, player, npcs, cow, parked, crowd, cars, trip, HUNT, view, T, W, H, PEOPLE, PLACES, ROOMS, findPath, solid, openTalk } });
  return () => { running = false; off.forEach((fn) => fn()); playStation(null); };
}
