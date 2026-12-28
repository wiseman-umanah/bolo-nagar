import "server-only";
import type { Language } from "@/data/languages";
import { PEOPLE } from "./people";
import { object, think, translate } from "./sarvam";

/* Rewrites the city's lines in another language. Sarvam 105B splits each one into words, so every tile in the
   game still has a meaning. If its answer doesn't hold up, Mayura translates that line instead. */
export interface Ask { key: string; kind: "say" | "reply" | "word"; en: string; hi: string; kid: "m" | "f"; who: string }
export interface Entry { text: string; words: [string, string, string][] }

const kept = new Map<string, Entry>(); // shared by everyone who plays in the same language
const text = (description: string) => ({ type: "string", description });
const schema = (l: Language) => object({ lines: { type: "array", items: object({ id: { type: "integer" }, text: text(`The whole line in ${l.name}, in ${l.script} script, with punctuation`), words: { type: "array", items: object({ native: text(`One ${l.name} word in ${l.script} script, no punctuation`), latin: text("How to say it, in simple Latin letters"), meaning: text("What this one word means in English, 1 to 3 words") }) } }) } });

const bare = (s: string) => s.normalize("NFC").replace(/[\p{P}\p{S}\s\u200B-\u200D]/gu, "");
function check(raw: unknown, ask: Ask, l: Language): Entry | null {
  const r = raw as { text?: unknown; words?: { native?: unknown; latin?: unknown; meaning?: unknown }[] } | undefined;
  if (typeof r?.text !== "string" || !Array.isArray(r.words) || !r.words.length || r.words.length > 24 || r.text.length > 250) return null;
  const words = r.words.map((w): [string, string, string] => [String(w?.native ?? "").trim(), String(w?.latin ?? "").trim(), String(w?.meaning ?? "").trim().toLowerCase()]);
  if (words.some(([native, latin]) => !l.letters.test(native) || !/[a-z]/i.test(latin) || native.length > 60 || latin.length > 80)) return null;
  if (ask.kind !== "say" && bare(words.map((w) => w[0]).join("")) !== bare(r.text)) return null; // the tiles must add up to the line
  return { text: r.text.trim(), words };
}

export async function teachLines(asks: Ask[], l: Language): Promise<Record<string, Entry>> {
  const id = (a: Ask) => `${l.id}|${a.key}`, out: Record<string, Entry> = {}, missing = asks.filter((a) => { const e = kept.get(id(a)); if (e) out[a.key] = e; return !e; });
  if (!missing.length) return out;
  let answers: { id?: number }[] = [];
  try {
    const list = missing.map((a, i) => ({ id: i, english: a.en, hindi: a.hi, use: a.kind === "word" ? "a single word or name for a vocabulary card" : a.kind === "reply" ? `said by the player, a young ${a.kid === "f" ? "woman" : "man"}, to someone they respect` : `said by ${PEOPLE[a.who] ?? "someone in the city"}` }));
    const made = await think(schema(l), [
      { role: "system", content: `You write the dialogue of a friendly game that teaches ${l.name} to beginners. Rewrite each line in short, natural, everyday spoken ${l.name}, the way people really talk at home and in the bazaar. The English gives the meaning and the Hindi gives the tone. Never leave a line in Hindi unless ${l.name} uses the same word. "Nani" is the player's mother's mother: use the usual ${l.name} word for her. Split every line into its words, in order, exactly as written in "text". Return every id once.` },
      { role: "user", content: JSON.stringify(list) },
    ], { temperature: 0.2, max_tokens: 4000 });
    answers = Array.isArray(made?.lines) ? made.lines : [];
  } catch (e) { const status = (e as { statusCode?: number }).statusCode; if (status && status !== 500 && status !== 503) throw e; }
  await Promise.all(missing.map(async (a, i) => {
    let entry = check(answers.find((x) => x?.id === i), a, l);
    if (!entry) { const t = await translate(a.en, l, a.kid).catch(() => null); if (t) { const n = t.text.replace(/[.,!?।"“”]/g, " ").trim().split(/\s+/), r = t.roman.replace(/[.,!?।"“”]/g, " ").trim().split(/\s+/); entry = { text: t.text, words: n.map((w, k) => [w, n.length === r.length ? r[k] : k ? "" : r.join(" "), n.length === 1 ? a.en.toLowerCase() : ""]) }; } }
    if (entry) { if (kept.size > 6000) kept.delete(kept.keys().next().value!); kept.set(id(a), entry); out[a.key] = entry; }
  }));
  return out;
}
