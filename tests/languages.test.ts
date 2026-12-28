import test from "node:test";
import assert from "node:assert/strict";
import { LANGUAGES } from "../src/data/languages";
import { firstDay, newDay } from "../src/data/days";
import { dayItems, opening } from "../src/data/lessons";
import { scoreSpeech } from "../src/lib/score";
test("answers are scored in every script, and in Latin letters", () => {
  const lines: Record<string, [string, string, string][]> = { ta: [["வணக்கம்", "vanakkam", "hello"], ["பாட்டி", "paatti", "grandma"]], bn: [["নমস্কার", "nomoshkar", "hello"], ["দিদা", "dida", "grandma"]], te: [["నమస్కారం", "namaskaram", "hello"]], gu: [["નમસ્તે", "namaste", "hello"]], kn: [["ನಮಸ್ಕಾರ", "namaskara", "hello"]], ml: [["നമസ്കാരം", "namaskaram", "hello"]], pa: [["ਧੰਨਵਾਦ", "dhannvaad", "thanks"]], od: [["ନମସ୍କାର", "namaskar", "hello"]], mr: [["नमस्कार", "namaskar", "hello"]] };
  for (const l of LANGUAGES.filter((x) => x.id !== "hi")) { const w = lines[l.id].map(([hi, roman, gloss]) => ({ hi, roman, gloss })); assert.ok(w.every((x) => l.letters.test(x.hi)), l.id); assert.equal(scoreSpeech(w, w.map((x) => x.hi).join(" ") + "!").score, 100, l.id); assert.equal(scoreSpeech(w, w.map((x) => x.roman).join(" ")).score, 100, l.id); assert.equal(scoreSpeech(w, "कुछ और").score, 0, l.id); }
});
test("numbers written as digits count in every language", () => { const w = [{ hi: "இரண்டு", roman: "irandu", gloss: "two" }, { hi: "கிலோ", roman: "kilo", gloss: "kilo" }]; assert.equal(scoreSpeech(w, "2 கிலோ").score, 100); assert.equal(scoreSpeech(w, "௨ கிலோ").score, 100); assert.equal(scoreSpeech(w, "3 கிலோ").score, 50); });
test("every line sent for translation has a meaning and fits the limits", () => { for (const kid of ["m", "f"] as const) for (const i of [...opening(kid), ...dayItems(firstDay(), kid), ...Array.from({ length: 60 }, (_, d) => dayItems(newDay(d + 2), kid)).flat()]) { assert.ok(i.en && i.hi && i.key, JSON.stringify(i)); assert.ok(i.en.length < 260 && i.hi.length < 260 && i.key.length < 260, i.key); } });
