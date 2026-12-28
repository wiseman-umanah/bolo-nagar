import { create } from "zustand";
import { STOCK } from "@/data/people";
import { beatItems, chatItems } from "@/data/lessons";
import { isStranger, personOf, streetTalk } from "@/data/strangers";
import { parseWord, type Beat, type Line, type Word } from "@/data/types";
import type { Mood } from "@/game/art/portraits";
import { emit } from "@/game/signals";
import { LANGUAGE, englishOf, ensure, has, line as inTown, reply as inWords, type Item } from "@/lib/lingo";
import { isTouch } from "@/lib/touch";
import { scoreSpeech, type Mark } from "@/lib/score";
import { MIC_HELP, api, hush, isConnected, isRecording, play, say, sounds, startRecording, stopRecording, transcribe } from "@/lib/voice";
import { FINE, WORD_PAY, goToJail, nextBeat, phaseOf, useGame } from "./game";

const PASS = 60;
interface Reply { text: string; roman: string; english: string; audio: string | null }
interface TalkState {
  npc: string | null; beat: Beat | null; line: Line; words: Word[]; marks: Mark[] | null; prompt: string; meaning: string; status: string; mood: Mood;
  free: boolean; shown: boolean; busy: boolean; passed: boolean; police: boolean; typing: boolean; recording: boolean; stream: MediaStream | null; voiceNote: Blob | null; mooUntil: number;
}
const blank: TalkState = { npc: null, beat: null, line: ["", "", ""], words: [], marks: null, prompt: "", meaning: "", status: "", mood: "idle", free: false, shown: false, busy: false, passed: false, police: false, typing: false, recording: false, stream: null, voiceNote: null, mooUntil: 0 };
export const useTalk = create<TalkState>()(() => blank);

const get = useTalk.getState, set = useTalk.setState;
let turn = 0; // goes up with every new line, so late answers to an old line are dropped
let past: { role: "user" | "assistant"; text: string }[] = [];

const pair = (native: string, roman: string): Word[] => { const h = native.trim().split(/\s+/), r = roman.trim().split(/\s+/); return h.map((hi, i) => ({ hi, roman: h.length === r.length ? r[i] : "", gloss: "" })); };
export const myLine = () => get().words.map((w) => w.hi).join(" ");
const kid = () => useGame.getState().kid;
const ready = () => (!isConnected() ? "Type your line" : isTouch() ? "Hold the button and speak" : "Hold the button or Space");

/** From Day 2, words you've said clearly twice are hidden so you have to remember them. */
export const isHidden = (w: Word) => { const g = useGame.getState(), t = get(); return g.day > 1 && !t.free && !t.shown && !t.marks && Boolean(w.gloss) && (g.words[w.hi]?.n ?? 0) >= 2; };

export async function npcSays(text = get().line[0], audio?: string | null) {
  const { npc } = get(), mine = turn; if (!npc) return;
  if (text === "...") return; if (npc === "cow") { hush(); sounds.moo(); set({ mooUntil: performance.now() + 700 }); return; }
  try { if (audio) await play(audio); else await say(text, npc); } catch (e) { if (mine === turn) set({ status: (e as Error).message }); }
}
export async function hearMyLine(slow = false) {
  const mine = turn; if (!get().words.length) return;
  try { if (!(await say(myLine(), kid(), slow))) set({ status: "Voices play once Sarvam is connected." }); } catch (e) { if (mine === turn) set({ status: (e as Error).message }); }
}

/** Lines that aren't in the player's language yet are fetched first. */
export const fetchLines = (items: Item[], progress?: (share: number) => void) => ensure(items, async (list) => (await api<{ book: Record<string, { text: string; words: [string, string, string][] }> }>("lesson", { items: list })).book, progress);
function whenReady(items: Item[], npc: string, show: () => void) {
  if (has(items)) return show();
  const mine = ++turn; hush(); set({ beat: null, free: false, words: [], marks: null, passed: false, line: ["...", "", ""], prompt: "", meaning: "", mood: "think", busy: true, status: `${personOf(npc).name} is finding the ${LANGUAGE.name} words...` });
  fetchLines(items).then(() => { if (mine === turn) show(); }, (e: Error) => { if (mine === turn) set({ busy: false, mood: "idle", status: e.message }); });
}
function showBeat(beat: Beat) { const npc = get().npc; if (npc) whenReady(beatItems(beat, kid(), npc), npc, () => openBeat(beat)); }
function openBeat(beat: Beat) {
  turn++; hush(); const theirs = inTown(beat.say), english = englishOf(beat, kid());
  set({ beat, free: false, shown: false, marks: null, passed: false, busy: false, voiceNote: null, mood: "idle", line: theirs, words: inWords(english, beat.words.map((w) => parseWord(w, kid())), kid()), prompt: "Your turn. Say this:", meaning: english, status: ready() });
  void npcSays(theirs[0]);
}
function freeChat(npc: string) { whenReady(chatItems(npc, kid()), npc, () => openChat(npc)); }
function openChat(npc: string) {
  turn++; hush();
  const person = personOf(npc), t = person.tryLine, hello = inTown(person.hello);
  set({ beat: null, free: true, shown: false, marks: null, passed: false, busy: false, voiceNote: null, mood: "idle", line: hello, words: t ? inWords(t[2], pair(t[0], t[1]), kid()) : [], prompt: t ? "Say anything you like, or try this:" : "You two understand each other now.", meaning: t ? t[2] : "", status: t ? ready() : "" });
  void npcSays(hello[0]);
}
/** Starts a conversation. Pass a beat to open with it, and `police` when you have been caught. */
export function openTalk(npc: string, first?: Beat, police = false) {
  if (get().npc) return;
  past = []; set({ ...blank, typing: get().typing, npc, police }); useGame.getState().set({ talking: true, toast: null }); sounds.blip();
  const beat = first ?? nextBeat(npc); if (beat) showBeat(beat); else freeChat(npc);
}
export function closeTalk() {
  const { npc, beat, passed, police } = get(); if (!npc) return;
  turn++; stopRecording(); hush();
  set({ ...blank, typing: get().typing }); const g = useGame.getState(); g.set({ talking: false });
  if (police) { const jailed = !passed && g.money < FINE; if (jailed) goToJail(); else if (!passed) payFine(); emit("caughtOver", { forgiven: passed, jailed }); useGame.getState().save(); return; }
  else if (passed && beat?.win?.finish) { g.set({ finished: true, items: g.items.filter((i) => !["tomato", "medicine", "bag"].includes(i)), dialog: "dayEnd" }); emit("bigNight"); }
  else if (passed && beat?.win?.ride) emit("ride", { place: beat.win.ride.place, by: beat.win.ride.by ?? "auto" });
  g.save();
}
function payFine() { const g = useGame.getState(); g.set({ money: g.money - FINE }); g.notify(`You paid a ₹${FINE} fine`); useGame.getState().save(); }

export function goOn() {
  const { npc, beat, police } = get(); if (!npc) return;
  if (police || beat?.win?.finish || beat?.win?.ride) return closeTalk();
  if (isStranger(npc)) return isConnected() ? freeChat(npc) : showBeat(streetTalk(beat?.id)); // they stay until you leave
  const next = nextBeat(npc); if (next) showBeat(next); else closeTalk();
}
export function skipBeat() {
  const { npc, beat, busy, police } = get(); if (!npc || !beat || busy || isRecording()) return;
  if (police) return closeTalk();
  if (isStranger(npc)) return showBeat(streetTalk(beat.id));
  win(npc, beat, null); goOn();
}

function win(npc: string, beat: Beat, score: number | null) {
  const g = useGame.getState(), w = beat.win ?? {};
  let money = g.money + (w.money ?? 0) - Math.min(w.cost ?? 0, g.money), note = w.note, items = [...g.items], hunting = [...g.hunting];
  if (beat.haggle) { const price = Math.min(g.money, score === null ? beat.haggle.full : score >= 90 ? beat.haggle.great : beat.haggle.good); money -= price; note = score === null ? `${note} for the full ₹${price}` : `You talked ₹${beat.haggle.full} down to ₹${price}!`; }
  if (w.item) items = [...new Set([...items, w.item])]; if (w.gives) items = items.filter((i) => i !== w.gives); if (w.hunt) hunting.push(w.hunt); if (w.gives) hunting = hunting.filter((h) => h !== w.gives);
  g.set({ done: { ...g.done, [`${npc}.${beat.id}`]: score }, money, items, hunting, fast: g.fast || Boolean(w.fast), autoLent: g.autoLent || npc === "salim" });
  if (npc === "salim" && !g.autoLent) note = "Salim says you can borrow his auto any time!";
  if (note) g.notify(note); if (w.cowMoves) emit("cowMoves");
  set({ passed: true }); g.save();
}

async function judge(text: string) {
  const mine = turn, { npc, beat, words, line, police, shown } = get(); if (!npc || !beat) return;
  const { score, marks } = scoreSpeech(words, text), passed = score >= PASS, g = useGame.getState();
  let fresh = 0; words.forEach((w, i) => { if (marks[i] === "hit" && w.gloss && g.learn(w, !shown)) fresh++; });
  if (fresh) g.set({ money: g.money + fresh * WORD_PAY });
  set({ marks, prompt: `${npc === "cow" ? "The cow" : personOf(npc).name} heard: ${text}`, mood: "think", status: passed ? `${score}% clear${fresh ? `. ${fresh} new word${fresh > 1 ? "s" : ""}, +₹${fresh * WORD_PAY}` : ""}` : `${score}% clear. Try the pink and yellow words again.` });
  if (passed) { sounds.win(); if (police || isStranger(npc)) set({ passed: true }); else win(npc, beat, score); } else sounds.lose();
  let reply: { line: Line; audio?: string | null } | null = null;
  if (isConnected() && npc !== "cow") {
    try { const r = await api<Reply>("react", { who: npc, name: g.name, said: line[0], target: words.map((w) => w.hi).join(" "), heard: text.slice(0, 400), score, passed }); reply = { line: [r.text, r.roman, r.english], audio: r.audio }; } catch { /* use a stock line */ }
  }
  if (mine !== turn) return;
  if (!reply) { const list = npc === "cow" ? [STOCK.cow[passed ? 0 : 1]] : STOCK[score >= 85 ? "great" : passed ? "good" : "poor"]; reply = { line: inTown(list[Math.floor(Math.random() * list.length)]) }; }
  set({ busy: false, mood: passed ? "happy" : "doubt", line: reply.line });
  if (!isRecording()) void npcSays(reply.line[0], reply.audio);
}

async function chat(text: string) {
  const mine = turn, { npc } = get(); if (!npc) return;
  set({ prompt: `You said: ${text}`, mood: "think", status: `${personOf(npc).name} is thinking...` });
  try {
    if (!isConnected()) throw new Error("Free chat needs Sarvam to be connected.");
    const g = useGame.getState();
    const r = await api<Reply & { next: Omit<Reply, "audio"> }>("chat", { who: npc, name: g.name, kid: g.kid, time: phaseOf(g.minutes), heard: text.slice(0, 400), past: past.slice(-6), opener: inTown(personOf(npc).hello)[0] });
    if (mine !== turn) return;
    past.push({ role: "user", text: text.slice(0, 300) }, { role: "assistant", text: r.text });
    set({ mood: "happy", busy: false, line: [r.text, r.roman, r.english], words: pair(r.next.text, r.next.roman), meaning: r.next.english, prompt: "Say anything, or try this:", status: "Keep going" });
    if (!isRecording()) void npcSays(r.text, r.audio);
  } catch (e) { if (mine === turn) set({ mood: "idle", busy: false, status: (e as Error).message }); }
}

export async function submit(text: string) {
  if (!text.trim()) return set({ mood: "doubt", busy: false, status: "They heard nothing. Get closer to the mic." });
  set({ busy: true }); if (get().free) await chat(text); else await judge(text);
}
export function typeLine(text: string) { const t = get(); if (!text.trim() || t.busy || t.passed || isRecording()) return false; set({ voiceNote: null }); void submit(text.trim()); return true; }

export function startMic() {
  const t = get(); if (!t.npc || t.busy || t.passed || !t.words.length) return;
  if (!isConnected()) return set({ typing: true, status: "Speaking works once Sarvam is connected." });
  const mine = turn;
  void startRecording((stream) => { if (mine !== turn) return stopRecording(); set({ recording: true, stream, mood: "listen", marks: null, status: "Let go when you're done" }); }, async ({ wav, error }) => {
    set({ recording: false, stream: null }); if (mine !== turn) return; set({ mood: "idle" });
    if (error) return set({ status: MIC_HELP[error], typing: get().typing || error === "blocked" });
    set({ busy: true, mood: "think", status: "Working out what you said..." });
    try { const text = await transcribe(wav!); if (mine !== turn) return; set({ voiceNote: wav }); await submit(text); }
    catch (e) { if (mine === turn) set({ mood: "doubt", busy: false, status: (e as Error).message }); }
  });
}
export const revealWords = () => set({ shown: true });
/** "How do I say...?" Replaces the suggested line with a translation of the player's own words. */
export async function teach(english: string): Promise<void> {
  const mine = turn, r = await api<{ text: string; roman: string }>("custom", { text: english, speaker: kid() }); if (mine !== turn) return;
  const words = pair(r.text, r.roman); set({ words, meaning: english, marks: null, prompt: words[0]?.roman ? "Say this:" : `Say this: ${r.roman}` }); void hearMyLine();
}
