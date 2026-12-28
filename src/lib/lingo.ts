import { languageOf } from "@/data/languages";
import type { Beat, Kid, Line, Word } from "@/data/types";

/* The city is written in Hindi. In any other language, Sarvam rewrites each line, word by word, and the
   browser keeps the result, so every line is only ever asked for once. */
const store = (() => { try { return globalThis.localStorage ?? null; } catch { return null; } })(); // some browsers and previews block storage altogether
const read = (key: string) => { try { return store?.getItem(key) ?? null; } catch { return null; } };
const write = (key: string, value: string) => { try { store?.setItem(key, value); } catch { /* storage is off or full: keep it for this visit */ } };

export const LANGUAGE = languageOf(read("bolo-language"));
export const isHindi = LANGUAGE.id === "hi";
export function changeLanguage(id: string) { write("bolo-language", id); location.reload(); }

/** One thing to put into the player's language. */
export interface Item { key: string; kind: "say" | "reply" | "word"; en: string; hi: string; kid?: Kid; who?: string }
export interface Entry { text: string; words: [string, string, string][] }
type Book = Record<string, Entry>;
const KEY = `bolo-words-${LANGUAGE.id}`;
const book: Book = isHindi ? {} : (() => { try { return JSON.parse(read(KEY) || "{}") as Book; } catch { return {}; } })();

export const englishOf = (b: Pick<Beat, "english">, kid: Kid) => (typeof b.english === "string" ? b.english : b.english[kid]);
export const sayItem = (l: Line, who?: string): Item => ({ key: `s|${l[0]}`, kind: "say", en: l[2], hi: l[0], who });
export const replyItem = (en: string, hi: string, kid: Kid): Item => ({ key: `r|${kid}|${en}`, kind: "reply", en, hi, kid });
export const wordItem = (w: Word): Item => ({ key: `w|${w.hi}`, kind: "word", en: w.gloss, hi: w.hi });

const roman = (e: Entry) => { const s = e.words.map((w) => w[1]).join(" "); return s.charAt(0).toUpperCase() + s.slice(1); };
const MOO = /^\(/; // the cow says the same thing everywhere
/** Somebody's line, in the player's language. */
export function line(l: Line): Line { if (isHindi) return l; if (MOO.test(l[2])) return [l[1], "", l[2]]; const e = book[`s|${l[0]}`]; return e ? [e.text, roman(e), l[2]] : ["...", "", l[2]]; }
/** The player's line, one tile per word. */
export function reply(en: string, words: Word[], kid: Kid): Word[] { if (isHindi) return words; const e = book[`r|${kid}|${en}`]; return e ? e.words.map(([hi, roman, gloss]) => ({ hi, roman, gloss })) : []; }
/** A single word or name. */
export function word<W extends Word>(w: W): W { if (isHindi) return w; const e = book[`w|${w.hi}`]; return e ? { ...w, hi: e.text, roman: e.words.map((x) => x[1]).join(" ") } : { ...w, hi: w.roman }; }
export const named = (hi: string, romanised: string, gloss: string) => word({ hi, roman: romanised, gloss });
/** The first of each line. A place and the room inside it can share a name, and the place comes first. */
export const once = (items: Item[]) => items.filter(((seen) => (i: Item) => !seen.has(i.key) && Boolean(seen.add(i.key)))(new Set<string>()));
export const has = (items: Item[]) => isHindi || items.every((i) => i.key in book || MOO.test(i.en));

/** Which languages were prepared in advance with `npm run languages`. They need no waiting. */
export const readyMade: Promise<string[]> = typeof document === "undefined" ? Promise.resolve([]) : fetch("/packs/index.json").then((r) => (r.ok ? r.json() : [])).catch(() => []);
let pack: Promise<void> | null = null;
const loadPack = () => (pack ??= readyMade.then(async (ids) => { if (isHindi || !ids.includes(LANGUAGE.id)) return; const made = (await (await fetch(`/packs/${LANGUAGE.id}.json`)).json()) as Book; for (const k in made) book[k] = made[k]; }).catch(() => {}));

type Ask = (items: Item[]) => Promise<Book>;
const asking = new Map<string, Promise<void>>();
/** Makes sure these lines are in the player's language. Throws if some are still missing. */
export async function ensure(items: Item[], ask: Ask, progress?: (share: number) => void): Promise<void> {
  if (isHindi) return; await loadPack();
  const wanted = [...once(items.filter((i) => !MOO.test(i.en) && !(i.key in book)))], waiting = new Set(wanted.flatMap((i) => asking.get(i.key) ?? [])), fresh = wanted.filter((i) => !asking.has(i.key)), groups: Item[][] = [];
  for (let i = 0; i < fresh.length; i += 8) groups.push(fresh.slice(i, i + 8));
  let done = 0; progress?.(groups.length ? 0 : 1);
  const get = async (group: Item[], again: boolean): Promise<void> => {
    try { const made = await ask(group); for (const i of group) if (made[i.key]) book[i.key] = made[i.key]; write(KEY, JSON.stringify(book)); } catch (e) { if (!again) throw e; }
    const left = group.filter((i) => !(i.key in book)); if (left.length && again) { await new Promise((r) => setTimeout(r, 1500)); await get(left, false); }
  };
  const run = async () => { for (let g = groups.shift(); g; g = groups.shift()) { const mine = g; const job = get(mine, true); mine.forEach((i) => asking.set(i.key, job)); try { await job; } finally { mine.forEach((i) => asking.delete(i.key)); progress?.(++done / total); } } };
  const total = groups.length; await Promise.all([...waiting, ...Array.from({ length: 3 }, run)]);
  if (!has(items)) throw new Error(`Some ${LANGUAGE.name} lines didn't arrive. Try again.`);
}
