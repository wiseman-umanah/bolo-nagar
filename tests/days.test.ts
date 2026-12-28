import test from "node:test";
import assert from "node:assert/strict";
import { firstDay, newDay } from "../src/data/days";
import { CAUGHT } from "../src/data/street";
import { parseWord, type Beat } from "../src/data/types";
import { scoreSpeech } from "../src/lib/score";

const winnable = (b: Beat) => { for (const kid of ["m", "f"] as const) { const words = b.words.map((w) => parseWord(w, kid)); assert.ok(words.every((w) => w.hi && w.roman && w.gloss), b.id); assert.equal(scoreSpeech(words, words.map((w) => w.hi).join(" ")).score, 100, b.id); assert.equal(scoreSpeech(words, words.map((w) => w.roman).join(" ")).score, 100, b.id); } };

test("a year of days: every line can be won and every errand can be reached", () => {
  const seen = new Set<string>();
  for (let day = 1; day <= 366; day++) {
    const plan = day === 1 ? firstDay() : newDay(day), keys = new Set(Object.entries(plan.beats).flatMap(([npc, beats]) => beats.map((b) => `${npc}.${b.id}`)));
    Object.values(plan.beats).flat().forEach(winnable);
    for (const t of plan.tasks) for (const key of [t.key, ...[t.after ?? []].flat()]) assert.ok(keys.has(key), `day ${day}: ${key}`);
    for (const s of plan.sides) assert.ok(plan.beats[s.npc]?.length, `day ${day}: ${s.npc}`);
    seen.add(JSON.stringify(plan));
  }
  assert.equal(seen.size, 366);
});
test("you can always talk your way out", () => CAUGHT.forEach(winnable));
