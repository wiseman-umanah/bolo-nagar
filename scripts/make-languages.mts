/* Prepares whole languages in advance, so players don't wait and no credits are spent on them again.
   Start the game with your key (npm run dev, or wrangler pages dev out for the API), then: npm run languages -- ta bn        (or leave the list out for all of them)
   It writes public/packs/ta.json and so on. Have a native speaker read them, fix anything odd, and commit them. */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { newDay, firstDay } from "../src/data/days";
import { LANGUAGES } from "../src/data/languages";
import { dayItems, opening } from "../src/data/lessons";
import { once, type Entry } from "../src/lib/lingo";
const site = process.env.SITE ?? "http://localhost:3000", days = Number(process.env.DAYS ?? 5), dir = new URL("../public/packs/", import.meta.url).pathname, only = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const items = once((["m", "f"] as const).flatMap((kid) => [...opening(kid), ...Array.from({ length: days }, (_, i) => dayItems(i ? newDay(i + 1) : firstDay(), kid)).flat()]).filter((i) => !i.en.startsWith("(")));
const rest = (ms: number) => new Promise((r) => setTimeout(r, ms));
for (const l of LANGUAGES.filter((x) => x.id !== "hi" && (!only.length || only.includes(x.id)))) {
  const file = `${dir}${l.id}.json`, book: Record<string, Entry> = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {}; let tries = 0;
  for (;;) {
    const left = items.filter((i) => !(i.key in book)); if (!left.length || tries > 5) break; const group = left.slice(0, 8);
    const res = await fetch(`${site}/api/lesson`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang: l.id, items: group }) }).catch((e) => { console.error("Is the game running?", e.message); process.exit(1); });
    const data = await res.json(), before = Object.keys(book).length; if (res.ok) Object.assign(book, data.book); else { console.log(`\n${data.error}`); if (res.status === 402 || res.status === 503) process.exit(1); }
    if (Object.keys(book).length === before) { tries++; await rest(4000); } else tries = 0;
    writeFileSync(file, JSON.stringify(book, null, 1)); process.stdout.write(`\r${l.name}: ${items.length - items.filter((i) => !(i.key in book)).length} of ${items.length} lines `); await rest(1300);
  }
  console.log(items.every((i) => i.key in book) ? "done" : "some lines are missing; run this again");
}
const whole = readdirSync(dir).filter((f) => f !== "index.json" && f.endsWith(".json")).filter((f) => { const b = JSON.parse(readFileSync(dir + f, "utf8")); return items.every((i) => i.key in b); }).map((f) => f.slice(0, -5));
writeFileSync(`${dir}index.json`, JSON.stringify(whole)); console.log("Ready in the game:", whole.join(", ") || "none yet");
