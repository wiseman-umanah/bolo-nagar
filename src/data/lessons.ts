import { replyItem, sayItem, wordItem, englishOf, type Item } from "@/lib/lingo";
import { VOCAB } from "./days";
import { PEOPLE, STOCK } from "./people";
import { CLUE_WORDS, PHASE_WORDS, PHRASES } from "./phrases";
import { PLACES } from "./places";
import { ROOMS } from "./rooms";
import { SHOP } from "./shop";
import { STREET_TALK, personOf } from "./strangers";
import { CAUGHT, SHOUTS, THANKS } from "./street";
import { parseWord, type Beat, type DayPlan, type Kid, type Line } from "./types";

/* Everything the city says, gathered up so it can be put into another language. */
const hindiOf = (b: Beat, kid: Kid) => b.words.map((w) => parseWord(w, kid).hi).join(" ");
export const beatItems = (b: Beat, kid: Kid, who?: string): Item[] => [sayItem(b.say, who), replyItem(englishOf(b, kid), hindiOf(b, kid), kid)];
export const chatItems = (who: string, kid: Kid): Item[] => { const p = personOf(who); return [sayItem(p.hello, who), ...(p.tryLine ? [replyItem(p.tryLine[2], p.tryLine[0], kid)] : [])]; };
const words = (list: readonly string[]) => list.map((w) => wordItem(parseWord(w, "m")));
const things = (list: { hi: string; roman: string; gloss: string }[]) => list.map(wordItem);

export const ORDER = { count: ["एक|ek|one", "दो|do|two", "तीन|teen|three", "चार|chaar|four", "पाँच|paanch|five"], kind: ["अदरक|adrak|ginger", "इलायची|ilaaychi|cardamom", "मसाले|masaale|spice"], sugar: ["चीनी कम|cheeni kam|less sugar", "चीनी ज़्यादा|cheeni zyaada|more sugar", "बिना चीनी|bina cheeni|no sugar"], tea: "चाय|chaay|tea" };
export const fareItem = (p: (typeof PLACES)[number]): Item => sayItem([`${p.to?.[0] ?? p.hi} चलिए।`, `${p.to?.[1] ?? p.roman} chaliye.`, `Take me to ${p.id === "home" ? "Nani's house" : `the ${p.name.toLowerCase().replace(/^the /, "")}`}, please.`]);
export const fareLine = (p: (typeof PLACES)[number]): Line => { const i = fareItem(p); return [i.hi, "", i.en]; };

/** What the opening needs before it can start. */
export const opening = (kid: Kid): Item[] => [...Object.values(PHRASES).map((l) => sayItem(l as Line)), ...words(CLUE_WORDS), ...words(Object.values(PHASE_WORDS)), ...PEOPLE.nani.beats.slice(0, 2).flatMap((b) => beatItems(b, kid, "nani"))];
/** The rest of a day, in the order you are likely to need it. */
export const dayItems = (plan: DayPlan, kid: Kid): Item[] => [
  ...Object.entries(plan.beats).flatMap(([who, beats]) => beats.flatMap((b) => beatItems(b, kid, who))), ...Object.entries(STOCK).flatMap(([k, l]) => (k === "cow" ? [] : l.map((x) => sayItem(x)))),
  ...STREET_TALK.flatMap((b) => beatItems(b, kid)), ...CAUGHT.flatMap((b) => beatItems(b, kid, "yadav")), ...things(PLACES.map((p) => ({ ...p, gloss: p.name.toLowerCase() }))), ...Object.keys(PEOPLE).flatMap((who) => chatItems(who, kid)), ...["stranger_m", "stranger_f"].flatMap((who) => chatItems(who, kid)),
  ...[...SHOUTS, ...THANKS].map((l) => sayItem(l)), ...things(ROOMS.flatMap((r) => [{ ...r, gloss: r.name }, ...r.items])), ...words([...VOCAB, ...ORDER.count, ...ORDER.kind, ...ORDER.sugar, ORDER.tea]), ...PLACES.map(fareItem), ...things(SHOP.map((s) => ({ ...s, gloss: s.id === "lights" ? "coloured lights" : s.id === "rangoli" ? "rangoli, chalk art" : s.id === "cycle" ? "bicycle" : s.id }))),
];
