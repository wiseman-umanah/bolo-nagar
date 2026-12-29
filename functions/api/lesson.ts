import { languageOf } from "../../src/data/languages";
import { BadInput, endpoint } from "../../src/server/endpoint";
import { teachLines } from "../../src/server/lessons";

/** Puts a few of the city's lines into another language, word by word. */
export const onRequestPost = endpoint(async ({ items, lang }) => {
  if (!Array.isArray(items) || !items.length || items.length > 10) throw new BadInput("Ask for 1 to 10 lines.");
  const lines = items.map((i) => { const ok = i && [i.key, i.en, i.hi].every((v) => typeof v === "string" && v && v.length <= 260) && ["say", "reply", "word"].includes(i.kind); if (!ok) throw new BadInput("One of those lines is not readable."); return { key: i.key as string, en: i.en as string, hi: i.hi as string, kind: i.kind as "say" | "reply" | "word", kid: i.kid === "f" ? "f" as const : "m" as const, who: typeof i.who === "string" ? i.who : "" }; });
  return { book: await teachLines(lines, languageOf(lang)) };
});
