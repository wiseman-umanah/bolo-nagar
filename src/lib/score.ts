export type Mark = "hit" | "near" | "miss";

// Compares what Nani heard with the line you were given. Works for every Indian script and Latin letters.
const isNative = (s: string) => /[\u0900-\u0DFF]/.test(s);

const ENGLISH: Record<string, string> = { one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", hundred: "100" };
const NUMBERS: Record<string, string> = { 1: "एक", 2: "दो", 3: "तीन", 4: "चार", 5: "पाँच", 6: "छह", 7: "सात", 8: "आठ", 9: "नौ", 10: "दस", 100: "सौ" };

function normalise(word: string) {
  let w = word.normalize("NFD").replace(/\u093C/g, "").normalize("NFC").replace(/[\u200B-\u200D]/g, "").toLowerCase();
  if (/^#\d+$/.test(w)) return w;
  if (/[\u0900-\u097F]/.test(w)) return w.replace(/ँ/g, "ं").replace(/[^\u0900-\u0963]/g, "");
  if (isNative(w)) return w.replace(/[^\p{L}\p{M}]/gu, "");
  return w.replace(/[^a-z]/g, "").replace(/ph/g, "f").replace(/w/g, "v").replace(/ee|ey/g, "i").replace(/oo/g, "u")
    .replace(/(.)\1+/g, "$1").replace(/iy/g, "i").replace(/([aiu])n$/, "$1");
}

function similarity(a: string, b: string) {
  if (a === b) return 1;
  if (!a.length || !b.length) return 0;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return 1 - row[b.length] / Math.max(a.length, b.length);
}

/** words: [{hi, roman}]  ->  { score: 0-100, marks: ["hit" | "near" | "miss"] } */
export function scoreSpeech(words: { hi: string; roman: string; gloss?: string }[], heardText: string): { score: number; marks: Mark[] } {
  // Speech to text often writes "दो" as "2", and may mix scripts, so handle each word on its own.
  const heard = heardText.replace(/[\u0966-\u096F\u09E6-\u09EF\u0A66-\u0A6F\u0AE6-\u0AEF\u0B66-\u0B6F\u0BE6-\u0BEF\u0C66-\u0C6F\u0CE6-\u0CEF\u0D66-\u0D6F]/g, (d) => String((d.charCodeAt(0) & 15) - 6)).replace(/\d+/g, (d) => ` #${d} `)
    .split(/[\s,.।!?|-]+/).map(normalise).filter(Boolean);
  const target = words.map((w) => ({ hi: normalise(w.hi.replace(/\s/g, "")), roman: normalise((w.roman || "").replace(/\s/g, "")), number: ENGLISH[w.gloss ?? ""] }));
  const alike = (t: { hi: string; roman: string; number?: string }, said: string) => said.startsWith("#") ? Number(said === `#${t.number}` || (NUMBERS[said.slice(1)] !== undefined && normalise(NUMBERS[said.slice(1)]) === t.hi)) : similarity(isNative(said) ? t.hi : t.roman, said);
  const n = target.length, m = heard.length;
  // Best in-order match. One target word may match two heard words ("भरके" = "भर के").
  const best = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  const from = Array.from({ length: n + 1 }, () => new Array<[number | "skip" | "extra", number]>(m + 1).fill(["skip", 0]));
  const worth = (s: number) => (s >= 0.6 ? s : 0);
  for (let i = 1; i <= n; i++) {
    for (let j = 0; j <= m; j++) {
      best[i][j] = best[i - 1][j]; from[i][j] = ["skip", 0];
      if (j > 0 && best[i][j - 1] > best[i][j]) { best[i][j] = best[i][j - 1]; from[i][j] = ["extra", 0]; }
      for (const take of [1, 2]) {
        if (j < take) continue;
        const s = worth(alike(target[i - 1], heard.slice(j - take, j).join("")));
        if (s && best[i - 1][j - take] + s > best[i][j]) { best[i][j] = best[i - 1][j - take] + s; from[i][j] = [take, s]; }
      }
    }
  }
  const got = new Array<number>(n).fill(0);
  for (let i = n, j = m; i > 0; ) {
    const [move, s] = from[i][j];
    if (move === "extra") j--;
    else if (move === "skip") i--;
    else { got[i - 1] = s; i--; j -= move; }
  }
  const marks = got.map((s): Mark => (s >= 0.74 ? "hit" : s >= 0.6 ? "near" : "miss"));
  const points = marks.reduce<number>((sum, mark) => sum + (mark === "hit" ? 1 : mark === "near" ? 0.5 : 0), 0);
  return { score: n ? Math.round((points / n) * 100) : 0, marks };
}

