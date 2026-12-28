import { tone } from "./voice";

/** Three stations, all written in code. The first is also the walking music. */
export const STATIONS = ["Raag FM", "Dhol FM", "Monsoon Lo-fi", "Radio off"] as const;
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];
let timer: ReturnType<typeof setInterval> | null = null, step = 0, note = 2;

function beat(station: number) {
  if (document.hidden) return;
  const wander = () => { note = Math.max(0, Math.min(7, note + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)])); return SCALE[note]; };
  if (station === 0) {
    if (step % 8 === 0) tone([131, 196], { type: "triangle", gap: 0, vol: 0.03, len: 1.8 });
    if ([0, 2, 3, 5, 6].includes(step % 8) && Math.random() < 0.8) tone([wander()], { type: "triangle", vol: 0.03, len: 0.5 });
  } else if (station === 1) {
    if ([0, 3, 4, 6].includes(step % 8)) tone([98], { type: "sine", vol: 0.11, len: 0.14 });
    if ([2, 5, 7].includes(step % 8)) tone([392, 330], { type: "triangle", gap: 0.02, vol: 0.05, len: 0.06 });
    if (step % 16 < 12 && step % 2 === 0) tone([wander() * 2], { type: "square", vol: 0.014, len: 0.14 });
  } else {
    const chord = [[220, 262, 330], [196, 247, 294], [175, 220, 262], [196, 247, 330]][Math.floor(step / 16) % 4];
    if (step % 16 === 0) tone(chord, { type: "sine", gap: 0.03, vol: 0.035, len: 3.4 });
    if (step % 4 === 2 && Math.random() < 0.7) tone([wander()], { type: "sine", vol: 0.035, len: 0.9 });
    if (step % 8 === 4) tone([110], { type: "sine", vol: 0.05, len: 0.2 });
  }
  step++;
}
/** Plays a station, or stops everything when `station` is null or "Radio off". */
export function playStation(station: number | null) {
  if (timer) clearInterval(timer); timer = null;
  if (station === null || station >= STATIONS.length - 1) return;
  timer = setInterval(() => beat(station), station === 1 ? 165 : station === 2 ? 300 : 270);
}
