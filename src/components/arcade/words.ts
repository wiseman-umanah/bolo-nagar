import { VOCAB } from "@/data/days";
import { PEOPLE } from "@/data/people";
import { PLACES } from "@/data/places";
import { parseWord, type Word } from "@/data/types";
import { LANGUAGE, englishOf, named, reply, word } from "@/lib/lingo";
import { useGame } from "@/store/game";

const DULL = new Set(["'s", "of", "is", "are", "am", "kind", "in", "at", "but", "was", "to me", "became", "came to", "come", "have", "has", "ma'am", "sir", "here is", "go", "happen", "-ing"]);
export const rand = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const known = (w: Word) => (useGame.getState().words[w.hi]?.n ?? 0) > 0;

function bank(): Word[] {
  const { kid } = useGame.getState();
  const all = new Map<string, Word>();
  for (const raw of VOCAB) { const w = word(parseWord(raw, "m")); if (!all.has(w.hi)) all.set(w.hi, w); }
  for (const w of Object.values(PEOPLE).flatMap((p) => p.beats).flatMap((b) => reply(englishOf(b, kid), b.words.filter((x): x is string => typeof x === "string").map((x) => parseWord(x, "m")), kid))) if (!all.has(w.hi)) all.set(w.hi, w);
  for (const p of PLACES) if (!p.hi.includes(" ")) all.set(p.hi, named(p.hi, p.roman, p.name.toLowerCase()));
  for (const w of Object.values(useGame.getState().words)) all.set(w.hi, w);
  return [...all.values()].filter((w) => w.gloss && w.roman && LANGUAGE.letters.test(w.hi) && !DULL.has(w.gloss));
}
/** Picks words to practise. Ones you've met but don't know well come up most. */
export function drawWords(count: number, skip: string[] = []): Word[] {
  const words = bank().filter((w) => !skip.includes(w.hi)), met = words.filter(known), picked: Word[] = [], meanings = new Set<string>();
  for (let i = 0; picked.length < count && i < 600; i++) { const w = rand(met.length > 3 && Math.random() < 0.65 ? met : words); if (picked.includes(w) || meanings.has(w.gloss) || ((useGame.getState().words[w.hi]?.n ?? 0) > 4 && Math.random() < 0.6)) continue; picked.push(w); meanings.add(w.gloss); }
  return picked;
}
