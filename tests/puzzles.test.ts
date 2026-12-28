import test from "node:test";
import assert from "node:assert/strict";
import { newPuzzle } from "../src/data/puzzles";
import { scoreSpeech } from "../src/lib/score";
test("every lock-up puzzle can be solved, and has one right answer", () => {
  const kinds = new Set<string>();
  for (let i = 0; i < 4000; i++) {
    const p = newPuzzle(i % 2 ? "m" : "f", true); kinds.add(p.kind);
    if (p.kind === "order") assert.deepEqual(p.pool.map((w) => w.hi).sort(), p.words.slice(1).map((w) => w.hi).sort());
    else if (p.kind === "say") assert.equal(scoreSpeech(p.words, p.words.map((w) => w.hi).join(" ")).score, 100);
    else { const answer = p.kind === "missing" ? p.words[p.gap] : p.word; assert.equal(p.options.length, 4); assert.equal(p.options.filter((o) => o.hi === answer.hi).length, 1); assert.equal(new Set(p.options.map((o) => o.gloss)).size, 4); }
  }
  assert.equal(kinds.size, 5);
});
