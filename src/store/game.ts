import { create } from "zustand";
import { firstDay, newDay } from "@/data/days";
import { PHASE_WORDS } from "@/data/phrases";
import { emit } from "@/game/signals";
import { LANGUAGE, isHindi, named } from "@/lib/lingo";
import type { Beat, DayPlan, Kid, Learned, Word } from "@/data/types";

export type DialogName = "intro" | "controls" | "map" | "notebook" | "shop" | "dayEnd" | "arcade" | "jail" | "earn" | "language";
export type ArcadeName = "cricket" | "chai" | "pairs";
export type VehicleName = "scooter" | "auto";
export interface TaxiState { phase: "waiting" | "driving"; hi: string; roman: string; place: string; shown: boolean; seconds: number; fare: number; trips: number }

/** Time left in the lock-up, in game minutes. */
export interface Jail { left: number; sentence: number; solved: number }
/** Where a vehicle was left. */
export interface Ride { kind: VehicleName; x: number; y: number; dir: "up" | "down" | "left" | "right" }
export const FINE = 50, WORD_PAY = 2;
/** Game minutes each solved puzzle takes off a sentence. */
export const PUZZLE_CUT = 90;

/** Everything that is written to the browser's storage. */
interface Saved {
  name: string; kid: Kid; day: number; minutes: number; money: number; done: Record<string, number | null>; items: string[]; words: Record<string, Learned>;
  owned: string[]; best: Record<string, number>; fast: boolean; hunting: string[]; finished: boolean; autoLent: boolean; seen: string[]; dog: boolean; jail: Jail | null; arrests: number; spot: { x: number; y: number } | null; rides: Ride[];
}
/** What the arrival movie is showing. */
export interface Cutscene { title: boolean; caption: [string, string, string] | null; message: boolean }
interface GameState extends Saved {
  /** How much of the city is in the player's language, from 0 to 1. Null when it all is. */ lesson: number | null; connected: boolean; playing: boolean; hasSave: boolean; plan: DayPlan; dialog: DialogName | null; arcade: ArcadeName; talking: boolean;
  toast: { text: string; id: number } | null; vehicle: VehicleName | null; stars: number; chased: boolean; station: number; music: boolean; taxi: TaxiState | null; cutscene: Cutscene | null; room: string | null; fade: boolean; area: string | null; raining: boolean;
  set: (patch: Partial<GameState>) => void;
  notify: (text: string) => void;
  learn: (word: Word, counted?: boolean) => boolean;
  save: () => void;
}

/** Each language is its own journey, with its own save. */
const KEY = isHindi ? "nani-city" : `nani-city-${LANGUAGE.id}`;
const SAVED: (keyof Saved)[] = ["name", "kid", "day", "minutes", "money", "done", "items", "words", "owned", "best", "fast", "hunting", "finished", "autoLent", "seen", "dog", "jail", "arrests", "spot", "rides"];
const read = (key: string) => { try { return localStorage.getItem(key) ?? ""; } catch { return ""; } };
/** Your name follows you when you change language. */
export const rememberName = (name: string) => { try { localStorage.setItem("bolo-name", name); } catch { /* storage is off */ } };
const fresh = (): Saved => ({ name: read("bolo-name"), kid: "m", day: 1, minutes: 7 * 60, money: 20, done: {}, items: [], words: {}, owned: [], best: {}, fast: false, hunting: [], finished: false, autoLent: false, seen: [], dog: false, jail: null, arrests: 0, spot: null, rides: [] });

function load(): Saved & { hasSave: boolean } {
  try {
    const old = JSON.parse(localStorage.getItem(KEY) || "null") as Saved | null;
    if (old && old.day >= 1 && old.words) return { ...fresh(), ...old, hasSave: old.day > 1 || Object.keys(old.done).length > 0 };
  } catch { /* storage is off, or the save is unreadable */ }
  return { ...fresh(), hasSave: false };
}
const planFor = (day: number) => (day === 1 ? firstDay() : newDay(day));

export const useGame = create<GameState>()((set, get) => {
  const saved = load();
  return {
    ...saved, lesson: null, connected: false, playing: false, plan: planFor(saved.day), dialog: "intro", arcade: "cricket", talking: false, toast: null, vehicle: null, stars: 0, chased: false, station: 0, music: true, taxi: null, cutscene: null, room: null, fade: false, area: null, raining: false,
    set: (patch) => set(patch),
    notify: (text) => set({ toast: { text, id: Date.now() } }),
    learn: ({ hi, roman, gloss }, counted = true) => { const old = get().words[hi]; set({ words: { ...get().words, [hi]: { hi, roman, gloss, n: (old?.n ?? 0) + (counted ? 1 : 0) } } }); return !old; },
    save: () => { const s = get(); try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(SAVED.map((k) => [k, s[k]])))); } catch { /* storage is off: play on without saving */ } },
  };
});
export const eraseSave = () => { try { localStorage.removeItem(KEY); } catch { /* storage is off */ } };

/* ---------- quest rules ---------- */
export const isDone = (key: string) => key in useGame.getState().done;
export const unlocked = (after?: string | string[]) => !after || [after].flat().every(isDone);
export const beatsOf = (npc: string): Beat[] => useGame.getState().plan.beats[npc] ?? [];
export function nextBeat(npc: string): Beat | null {
  const beat = beatsOf(npc).find((b) => !isDone(`${npc}.${b.id}`));
  return beat && unlocked(beat.after) && (!beat.needs || beat.needs.every((i) => useGame.getState().items.includes(i))) ? beat : null;
}
export const finishedWith = (npc: string) => beatsOf(npc).every((b) => isDone(`${npc}.${b.id}`));
export const currentTask = () => useGame.getState().plan.tasks.find((t) => unlocked(t.after) && !isDone(t.key)) ?? null;

export type Phase = "morning" | "afternoon" | "evening" | "night";
export const phaseOf = (minutes: number): Phase => { const h = (minutes / 60) % 24; return h < 5 ? "night" : h < 12 ? "morning" : h < 17 ? "afternoon" : h < 20 ? "evening" : "night"; };
export const phaseName = (p: Phase) => { const [hi, roman, gloss] = PHASE_WORDS[p].split("|"); return named(hi, roman, gloss); };

/** Can't pay the fine? Two puzzles' worth of time in the lock-up, and one more each time you're caught that day, up to five. */
export function goToJail() {
  const s = useGame.getState(), sentence = Math.min(5, 2 + s.arrests) * PUZZLE_CUT;
  s.set({ jail: { left: sentence, sentence, solved: 0 }, arrests: s.arrests + 1, dialog: "jail" }); useGame.getState().save();
}
/** Takes time off the sentence, and opens the door when nothing is left. */
export function serveTime(minutes: number, solved = false) {
  const s = useGame.getState(); if (!s.jail) return; const left = Math.max(0, s.jail.left - minutes);
  if (left) return s.set({ jail: { ...s.jail, left, solved: s.jail.solved + (solved ? 1 : 0) } });
  s.set({ jail: null, dialog: null }); s.notify("You're free! Drive slowly this time"); useGame.getState().save();
}

/** Fades to black, makes a change nobody sees, and fades back. */
export function fadeThrough(change: () => void) {
  if (useGame.getState().fade) return; useGame.getState().set({ fade: true });
  setTimeout(() => { change(); setTimeout(() => useGame.getState().set({ fade: false }), 160); }, 420);
}
/** Sleep. Moves to the next day if today's story is finished; otherwise just until morning. */
export const sleep = () => fadeThrough(wakeUp);
function wakeUp() {
  const s = useGame.getState();
  if (s.finished) {
    const day = s.day + 1;
    s.set({ day, done: {}, finished: false, fast: false, arrests: 0, hunting: [], items: s.items.filter((i) => i === "photo"), plan: newDay(day), minutes: 7 * 60, dialog: null });
    s.notify(`Day ${day}. Good morning! Nani is up already`);
  } else { s.set({ minutes: 7 * 60, dialog: null }); s.notify("Good morning! Your errands are still waiting"); }
  useGame.getState().set({ room: null }); useGame.getState().save(); emit("newDay");
}
