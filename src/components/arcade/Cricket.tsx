import { LANGUAGE } from "@/lib/lingo";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Word } from "@/data/types";
import { player } from "@/game/engine/sim";
import { scoreSpeech } from "@/lib/score";
import { MIC_HELP, isConnected, isRecording, say, sounds, startRecording, stopRecording, transcribe } from "@/lib/voice";
import { useGame } from "@/store/game";
import { MicButton } from "../MicButton";
import type { ArcadeProps } from "./Arcade";
import { pitch } from "./scenes";
import { useCountdown } from "./useCountdown";
import { drawWords, known, wait } from "./words";

/** Speaking practice: say the word before the ball reaches you. */
export function Cricket({ stage, bar, earn, lose, over }: ArcadeProps) {
  const [ball, setBall] = useState<{ n: number; word: Word; isNew: boolean } | null>(null), [answer, setAnswer] = useState(false), [note, setNote] = useState(""), [text, setText] = useState(""), [stream, setStream] = useState<MediaStream | null>(null);
  const live = useRef(true), n = useRef(0), time = useRef(0), checking = useRef(false), recent = useRef<string[]>([]), ready = useRef(false);
  const bowl = useCallback(() => {
    if (!live.current) return; const word = drawWords(1, recent.current)[0], isNew = !known(word); recent.current = [...recent.current, word.hi].slice(-6); n.current++; time.current = 0; checking.current = false; ready.current = true;
    setAnswer(false); setBall({ n: n.current, word, isNew }); setNote(isConnected() ? "Hold Space or the button and say it" : "Type the word"); if (isNew) void say(word.hi, useGame.getState().kid).catch(() => {});
  }, []);
  useEffect(() => { live.current = true; bowl(); return () => { live.current = false; stopRecording(); }; }, [bowl]);

  const out = useCallback(async (why: string, word: Word) => {
    if (!ready.current) return; ready.current = false; const left = lose(); sounds.lose(); setAnswer(true); setNote(`${why} It's ${word.roman}.`);
    await Promise.all([wait(2300), say(word.hi, useGame.getState().kid, true).catch(() => {})]); if (live.current) { if (left > 0) bowl(); else over("Three wickets down!"); }
  }, [bowl, lose, over]);
  const heard = useCallback(async (said: string, word: Word) => {
    if (!ready.current) return; const [mark] = scoreSpeech([word], said).marks; if (mark === "miss") return void out(said.trim() ? `Pinky heard “${said.trim().slice(0, 40)}”.` : "Pinky heard nothing.", word);
    ready.current = false; const runs = mark === "near" ? 1 : time.current < 0.5 ? 6 : 4; earn(runs, runs); useGame.getState().learn(word); if (runs > 1) sounds.win(); else sounds.blip(); setNote(`${runs === 6 ? "Six!" : runs === 4 ? "Four!" : "Close. One run."} ${word.hi} · ${word.roman}`);
    const began = performance.now(), fly = () => { const p = (performance.now() - began) / 900; if (p > 1 || !live.current) return; pitch(stage(), player.sheet, 1, p); requestAnimationFrame(fly); }; fly(); await wait(1500); bowl();
  }, [bowl, earn, out, stage]);
  useCountdown(ball?.n ?? null, Math.max(5500, 11000 - (ball?.n ?? 0) * 250), (p) => { if (!ready.current) return; time.current = p; pitch(stage(), player.sheet, p); bar(1 - p); }, () => { if (ball && !checking.current) void out("Too slow!", ball.word); }, () => isRecording() || checking.current || !ready.current);

  const talk = useCallback(() => {
    if (!ball || !ready.current || checking.current) return; if (!isConnected()) return setNote("Speaking works once Sarvam is connected. Type it for now.");
    void startRecording(setStream, async ({ wav, error }) => { setStream(null); if (!live.current || !ready.current) return; if (error) return setNote(MIC_HELP[error]); checking.current = true; setNote("Checking..."); try { const said = await transcribe(wav!); if (live.current) void heard(said, ball.word); } catch (e) { setNote((e as Error).message); } finally { checking.current = false; } });
  }, [ball, heard]);
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.code === "Space" && !(e.target as HTMLElement).closest("input, button:not([data-mic])")) { e.preventDefault(); if (!e.repeat) talk(); } }; addEventListener("keydown", key); return () => removeEventListener("keydown", key); }, [talk]);
  const type = () => { if (text.trim() && ball && !checking.current) { void heard(text, ball.word); setText(""); } };
  if (!ball) return null;
  return (
    <>
      <div className="ask" aria-live="polite">{answer ? <><p>{ball.word.gloss}</p><strong lang={LANGUAGE.id}>{ball.word.hi}</strong><p>{ball.word.roman}</p></> : <><p>{ball.isNew ? "New word! Read it, then say it" : "How do you say..."}</p><strong>{ball.word.gloss}</strong>{ball.isNew && <p><span lang={LANGUAGE.id}>{ball.word.hi}</span> · {ball.word.roman}</p>}</>}</div>
      <div className="speak"><MicButton recording={stream !== null} stream={stream} start={talk} /><div className="typing"><label htmlFor="bat">Or type it</label><div><input id="bat" value={text} maxLength={60} autoComplete="off" autoFocus={!isConnected()} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") type(); }} /><button onClick={type}>Hit</button></div></div></div>
      <p className="center" role="status">{note}</p>
    </>
  );
}
