import { LANGUAGE } from "./lingo";

/** Microphone, speech and the connection to our own server. The Sarvam key never comes near this file. */
let ctx: AudioContext | null = null;
let playing: AudioBufferSourceNode | null = null;
let playId = 0;
let recorder: MediaRecorder | null = null, limit: ReturnType<typeof setTimeout> | undefined, wanted = false;

export type RecordResult = { wav: Blob; error?: undefined } | { wav?: undefined; error: "blocked" | "early" | "short" | "unreadable" };
/** How loud the current voice is, for moving mouths. */
export const voiceLevel = { value: 0, speaking: false };
let connected = false;
export const isConnected = () => connected;

export function audio(): AudioContext { ctx ??= new AudioContext(); if (ctx.state === "suspended") void ctx.resume(); return ctx; }

export async function api<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`/api/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang: LANGUAGE.id, ...(body as object) }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Try again.");
  return data as T;
}
export async function connect(): Promise<boolean> { try { connected = (await (await fetch("/api/status")).json()).ready === true; } catch { connected = false; } return connected; }

export function tone(notes: number[], { type = "square" as OscillatorType, gap = 0.08, vol = 0.05, len = 0.16 } = {}) {
  const c = audio();
  notes.forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * gap; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(c.destination); o.start(t); o.stop(t + len); });
}
export const sounds = {
  win: () => tone([523, 659, 784, 1047]), lose: () => tone([262, 208]), blip: () => tone([440, 660]), coin: () => tone([784, 1047]),
  horn: () => tone([392, 494], { gap: 0, len: 0.32, vol: 0.045 }), moo: () => tone([150, 130, 110], { type: "sawtooth", gap: 0.16, len: 0.4, vol: 0.06 }),
  siren: () => tone([660, 880, 660, 880], { gap: 0.18, len: 0.2, vol: 0.035 }), dawn: () => tone([392, 523, 659, 784], { gap: 0.14, len: 0.3 }),
};

export function hush() { playId++; try { playing?.stop(); } catch { /* already ended */ } playing = null; window.speechSynthesis?.cancel(); voiceLevel.value = 0; voiceLevel.speaking = false; }

export async function play(b64: string) {
  hush();
  const id = playId, c = audio();
  const buffer = await c.decodeAudioData(Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0)).buffer);
  if (id !== playId) return;
  const source = c.createBufferSource(), meter = c.createAnalyser(), data = new Uint8Array(256);
  meter.fftSize = 256; source.buffer = buffer; source.connect(meter).connect(c.destination); playing = source; voiceLevel.speaking = true;
  const look = () => { if (playing !== source) return; meter.getByteTimeDomainData(data); let sum = 0; for (const v of data) sum += (v - 128) ** 2; voiceLevel.value = Math.sqrt(sum / data.length) / 128; requestAnimationFrame(look); };
  look();
  await new Promise<void>((done) => { source.onended = () => done(); source.start(); });
  if (playing === source) { playing = null; voiceLevel.speaking = false; voiceLevel.value = 0; }
}

/** Speaks a line. Without Sarvam it tries the browser's own voice, and returns false if there is none. */
export async function say(text: string, voice: string, slow = false): Promise<boolean> {
  hush();
  const id = playId;
  if (!connected) {
    const v = window.speechSynthesis?.getVoices().find((x) => x.lang.startsWith(LANGUAGE.id === "od" ? "or" : LANGUAGE.id));
    if (!v) return false;
    const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = slow ? 0.55 : 0.9;
    u.onstart = () => { voiceLevel.speaking = true; voiceLevel.value = 0.1; }; u.onend = () => { voiceLevel.speaking = false; voiceLevel.value = 0; };
    speechSynthesis.speak(u); return true;
  }
  const { audio: b64 } = await api<{ audio: string }>("say", { text, voice, slow });
  if (id === playId && !recorder) await play(b64);
  return true;
}

/* ---------- microphone ---------- */
export const isRecording = () => recorder !== null;
export function stopRecording() { wanted = false; if (recorder?.state === "recording") recorder.stop(); }

export async function startRecording(onStart: (stream: MediaStream) => void, onDone: (result: RecordResult) => void) {
  if (recorder || wanted) return;
  wanted = true; hush();
  let stream: MediaStream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } }); }
  catch { wanted = false; return onDone({ error: "blocked" }); }
  if (!wanted) { stream.getTracks().forEach((t) => t.stop()); return onDone({ error: "early" }); }
  const rec = new MediaRecorder(stream), chunks: Blob[] = [], began = Date.now();
  rec.ondataavailable = (e) => chunks.push(e.data);
  rec.onstop = async () => {
    stream.getTracks().forEach((t) => t.stop()); clearTimeout(limit); recorder = null; wanted = false;
    if (Date.now() - began < 450) return onDone({ error: "short" });
    let wav: Blob; try { wav = await toWav(new Blob(chunks, { type: rec.mimeType })); } catch { return onDone({ error: "unreadable" }); }
    onDone({ wav });
  };
  recorder = rec; limit = setTimeout(stopRecording, 12000); rec.start(); onStart(stream);
}

/** Every browser records differently, so always send 16 kHz mono WAV. */
async function toWav(blob: Blob): Promise<Blob> {
  const decoded = await audio().decodeAudioData(await blob.arrayBuffer());
  const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * 16000)), 16000);
  const src = off.createBufferSource(); src.buffer = decoded; src.connect(off.destination); src.start();
  const pcm = (await off.startRendering()).getChannelData(0), view = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF"); view.setUint32(4, 36 + pcm.length * 2, true); text(8, "WAVEfmt "); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, 16000, true); view.setUint32(28, 32000, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, "data"); view.setUint32(40, pcm.length * 2, true);
  pcm.forEach((v, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true));
  return new Blob([view], { type: "audio/wav" });
}
export async function transcribe(wav: Blob): Promise<string> {
  const b64 = await new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = no; r.readAsDataURL(wav); });
  return (await api<{ transcript: string }>("hear", { audio: b64 })).transcript;
}
export const MIC_HELP: Record<string, string> = { early: "Mic is ready. Hold while you speak.", short: "Too quick! Hold while you speak.", unreadable: "That didn't record. Try again.", blocked: "Your browser blocked the mic. Allow it, or type." };
