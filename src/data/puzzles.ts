import { LANGUAGE, englishOf, isHindi, reply, word } from "@/lib/lingo";
import { VOCAB } from "./days";
import { PEOPLE } from "./people";
import { parseWord, type Kid, type Word } from "./types";

/** What the lock-up can ask you. */
export type Puzzle =
  | { kind: "order"; english: string; words: Word[]; pool: Word[] }
  | { kind: "missing"; english: string; words: Word[]; gap: number; options: Word[] }
  | { kind: "meaning" | "listen"; word: Word; options: Word[] }
  | { kind: "say"; english: string; words: Word[] };

const DULL = new Set(["'s", "is", "are", "am", "in", "kind", "to me", "came to", "became", "have", "has", "of", "at"]);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
export const shuffle = <T,>(list: T[]) => list.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);

function sentences(kid: Kid) { return Object.values(PEOPLE).flatMap((p) => p.beats).map((b) => ({ english: englishOf(b, kid), words: reply(englishOf(b, kid), b.words.map((w) => parseWord(w, kid)), kid) })).filter((s) => s.words.length >= (isHindi ? 4 : 3) && s.words.every((w) => w.gloss) && s.words.length <= 7); }
function vocabulary(kid: Kid): Word[] { const all = new Map<string, Word>(); for (const w of [...VOCAB.map((v) => word(parseWord(v, kid))), ...sentences(kid).flatMap((s) => s.words)]) if (w.gloss && LANGUAGE.letters.test(w.hi) && !DULL.has(w.gloss) && !giveaway(w) && !all.has(w.hi)) all.set(w.hi, w); return [...all.values()]; }
/** Words like "ticket" or "laddoo" that sound the same in English are no puzzle. */
const giveaway = (w: Word) => { const a = w.roman.toLowerCase().slice(0, 4), b = w.gloss.toLowerCase(); return b.startsWith(a) || b.includes(w.roman.toLowerCase()); };
/** The answer and three others that differ in both spelling and meaning. */
function choices(answer: Word, kid: Kid): Word[] { const out = [answer]; for (const w of shuffle(vocabulary(kid))) { if (out.length === 4) break; if (out.every((o) => o.hi !== w.hi && o.gloss !== w.gloss)) out.push(w); } return shuffle(out); }

/** A random puzzle, never the same kind twice in a row. Listening needs a voice. */
export function newPuzzle(kid: Kid, hasVoice: boolean, last?: Puzzle["kind"]): Puzzle {
  const kinds: Puzzle["kind"][] = ["order", "missing", "meaning", "say", ...(hasVoice ? ["listen" as const] : [])], kind = pick(kinds.filter((k) => k !== last)), s = pick(sentences(kid));
  if (kind === "order") { let pool = shuffle(s.words.slice(1)); for (let i = 0; i < 9 && pool.every((w, k) => w.hi === s.words[k + 1].hi); i++) pool = shuffle(pool); return { kind, ...s, pool }; }
  if (kind === "missing") { const open = s.words.map((w, i) => (DULL.has(w.gloss) ? -1 : i)).filter((i) => i >= 0), gap = pick(open.length ? open : [0]); return { kind, ...s, gap, options: choices(s.words[gap], kid) }; }
  if (kind === "say") return { kind, ...s };
  const word = pick(vocabulary(kid)); return { kind, word, options: choices(word, kid) };
}
