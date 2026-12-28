import { PHRASES } from "@/data/phrases";
import { line } from "@/lib/lingo";
import { useGame } from "@/store/game";
import { camera } from "./sim";

type RGB = [number, number, number];
/** Colour of the light through the day: [hour, tint]. */
const LIGHT: [number, RGB][] = [[0, [96, 104, 168]], [4.5, [100, 108, 172]], [6, [214, 170, 168]], [7.5, [255, 236, 214]], [9.5, [255, 255, 255]], [15, [255, 252, 240]], [17, [255, 222, 176]], [18.3, [255, 188, 146]], [19.3, [170, 128, 170]], [20.5, [102, 108, 172]], [24, [96, 104, 168]]];
export function tint(minutes: number): RGB {
  const h = (minutes / 60) % 24, i = LIGHT.findIndex(([at]) => at > h), [h1, a] = LIGHT[Math.max(0, i - 1)], [h2, b] = LIGHT[i < 0 ? LIGHT.length - 1 : i], p = h2 === h1 ? 0 : (h - h1) / (h2 - h1);
  return a.map((v, k) => Math.round(v + (b[k] - v) * p)) as RGB;
}
/** 0 in daylight, 1 when lamps and windows are fully on. */
export const darkness = (minutes: number) => { const h = (minutes / 60) % 24; return h >= 20 || h < 5 ? 1 : h >= 18 ? (h - 18) / 2 : h < 6.5 ? 1 - (h - 5) / 1.5 : 0; };

/* ---------- time and weather ---------- */
let carry = 0, sinceSave = 0;
/** One game minute passes every half second, so a full day lasts twelve minutes. */
export function updateClock(dt: number) {
  carry += dt * 2; if (carry < 1) return; const add = Math.floor(carry); carry -= add;
  const g = useGame.getState(), minutes = (g.minutes + add) % 1440, h = minutes / 60, raining = g.day % 3 === 2 && h > 13.5 && h < 17;
  if (raining !== g.raining) { if (raining) g.notify(`${line(PHRASES.rain)[0]} · ${line(PHRASES.rain)[1]} · It's raining`); }
  g.set({ minutes, raining }); if ((sinceSave += add) > 30) { sinceSave = 0; g.save(); }
}

const drops = Array.from({ length: 150 }, () => [Math.random(), Math.random(), 0.7 + Math.random() * 0.6]);
const clouds = Array.from({ length: 7 }, (_, i) => ({ x: i * 330 + Math.random() * 120, y: Math.random() * 1400, w: 90 + Math.random() * 90 }));
interface Spark { x: number; y: number; vx: number; vy: number; life: number; colour: string }
let sparks: Spark[] = [], nextBurst = 0;

export function drawClouds(g: CanvasRenderingContext2D, t: number, night: number) {
  if (night > 0.5) return; g.fillStyle = "rgba(43,27,58,.09)";
  for (const c of clouds) { const x = ((c.x + t * 7) % 2500) - 220; for (let i = 0; i < 5; i++) { const w = c.w * [0.5, 0.85, 1, 0.8, 0.45][i]; g.fillRect(Math.round((x + (c.w - w) / 2) / 4) * 4, Math.round(c.y / 4) * 4 + i * 12, Math.round(w / 4) * 4, 12); } }
}
export function drawRain(g: CanvasRenderingContext2D, t: number, w: number, h: number) {
  g.fillStyle = "rgba(60,70,120,.16)"; g.fillRect(camera.x, camera.y, w, h); g.fillStyle = "rgba(214,236,255,.75)";
  for (const [a, b, s] of drops) { const y = ((b + t * 1.7 * s) % 1) * h, x = ((a - t * 0.22 * s) % 1 + 1) % 1 * w; g.fillRect(Math.round(camera.x + x), Math.round(camera.y + y), 1, 5); if (s > 1.1) g.fillRect(Math.round(camera.x + ((a * 7.3) % 1) * w), Math.round(camera.y + ((b * 3.7 + Math.floor(t * 6) * 0.31) % 1) * h), 3, 1); }
}
/** Fireworks fill the sky on the night you finish a day's story. */
export function drawFireworks(g: CanvasRenderingContext2D, t: number, dt: number, w: number, h: number) {
  if (t > nextBurst) { nextBurst = t + 0.5 + Math.random() * 0.9; const x = camera.x + w * (0.15 + Math.random() * 0.7), y = camera.y + h * (0.12 + Math.random() * 0.35), colour = ["#ffd35c", "#ff6f9f", "#8ff0ff", "#b6f28a", "#ffb0f0"][Math.floor(Math.random() * 5)]; for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, s = 34 + (i % 3) * 20; sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1.2, colour: i % 5 ? colour : "#fff" }); } }
  sparks = sparks.filter((s) => (s.life -= dt) > 0);
  for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 34 * dt; s.vx *= 0.985; g.globalAlpha = Math.min(1, s.life * 1.4); g.fillStyle = s.colour; const size = s.life > 0.5 ? 2 : 1; g.fillRect(Math.round(s.x), Math.round(s.y), size, size); } g.globalAlpha = 1;
}
/** Fireflies near the grass after dark. */
export function drawFireflies(g: CanvasRenderingContext2D, t: number, w: number, h: number) {
  for (let i = 0; i < 26; i++) { const on = Math.sin(t * 1.6 + i * 2.1); if (on < 0.1) continue; const wx = (i * 197 + Math.sin(t * 0.4 + i) * 22) % 620, wy = (i * 131 + Math.cos(t * 0.5 + i * 1.7) * 18) % 420, x = camera.x + ((wx - camera.x) % w + w) % w, y = camera.y + ((wy - camera.y) % h + h) % h; g.fillStyle = `rgba(230,255,140,${on * 0.9})`; g.fillRect(Math.round(x), Math.round(y), 2, 2); g.fillStyle = `rgba(230,255,140,${on * 0.2})`; g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 6, 6); }
}
