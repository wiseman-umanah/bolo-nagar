import { LANGUAGE } from "@/lib/lingo";
import { useEffect, useRef, useState } from "react";
import type { Puzzle } from "@/data/puzzles";
import type { Word } from "@/data/types";
import { scoreSpeech } from "@/lib/score";
import { MIC_HELP, isConnected, say, startRecording, stopRecording, transcribe } from "@/lib/voice";
import { useGame } from "@/store/game";
import { MicButton } from "../MicButton";

type Done = (right: boolean, words: Word[]) => void;
const Tile = ({ w, onClick, state = "" }: { w: Word; onClick?: () => void; state?: string }) => <button className={`tile ${state}`} disabled={!onClick} onClick={onClick}><b lang={LANGUAGE.id}>{w.hi}</b><span>{w.roman}</span></button>;

/** Put the words in order. A wrong try keeps the part you got right, so you can't get stuck. */
function Order({ p, done }: { p: Extract<Puzzle, { kind: "order" }>; done: Done }) {
  const [used, setUsed] = useState<number[]>([]), [slip, setSlip] = useState(false), built = [p.words[0], ...used.map((i) => p.pool[i])];
  const add = (i: number) => { const now = [...used, i]; setUsed(now); setSlip(false); if (now.length < p.pool.length) return; const right = now.filter((k, n) => p.pool[k].hi === p.words[n + 1].hi).length; if (right === p.pool.length) return done(true, p.words); let good = 0; while (p.pool[now[good]].hi === p.words[good + 1].hi) good++; setTimeout(() => { setUsed(now.slice(0, good)); setSlip(true); }, 700); };
  return <><p>Put the words in order: <b>“{p.english}”</b></p><div className="tiles built">{built.map((w, i) => <Tile key={i} w={w} />)}</div><div className="tiles">{p.pool.map((w, i) => <Tile key={i} w={w} state={used.includes(i) ? "used" : ""} onClick={used.includes(i) || used.length === p.pool.length ? undefined : () => add(i)} />)}</div><div className="row"><button disabled={!used.length} onClick={() => setUsed(used.slice(0, -1))}>Undo</button>{slip && <span>Not quite. The right part has been kept.</span>}</div></>;
}
function Choose({ options, answer, show, done }: { options: Word[]; answer: Word; show: "native" | "english"; done: Done }) {
  const [picked, setPicked] = useState<Word | null>(null);
  return <div className="tiles">{options.map((w) => { const state = !picked ? "" : w === answer || w.hi === answer.hi ? "hit" : w === picked ? "miss" : ""; const click = picked ? undefined : () => { setPicked(w); done(w.hi === answer.hi, [answer]); }; return show === "native" ? <Tile key={w.hi} w={w} state={state} onClick={click} /> : <button key={w.hi} className={`tile ${state}`} disabled={Boolean(picked)} onClick={click}><b>{w.gloss}</b></button>; })}</div>;
}
/** Say the whole line, or type it. */
function Say({ p, done }: { p: Extract<Puzzle, { kind: "say" }>; done: Done }) {
  const [stream, setStream] = useState<MediaStream | null>(null), [note, setNote] = useState(""), [text, setText] = useState(""), live = useRef(true); useEffect(() => { live.current = true; return () => { live.current = false; stopRecording(); }; }, []);
  const judge = (said: string) => { const { score } = scoreSpeech(p.words, said); if (score >= 60) done(true, p.words); else setNote(`${score}% clear. Try again.`); };
  const talk = () => { if (!isConnected()) return setNote("Speaking works once Sarvam is connected. Type it for now."); void startRecording(setStream, async ({ wav, error }) => { setStream(null); if (!live.current) return; if (error) return setNote(MIC_HELP[error]); setNote("Checking..."); try { const said = await transcribe(wav!); if (live.current) judge(said); } catch (e) { setNote((e as Error).message); } }); };
  return <><p>Say it to the Inspector: <b>“{p.english}”</b></p><div className="tiles">{p.words.map((w, i) => <Tile key={i} w={w} />)}</div><div className="speak">{isConnected() && <MicButton recording={stream !== null} stream={stream} start={talk} />}<div className="typing"><label htmlFor="plea">{isConnected() ? "Or type it" : "Type it"}</label><div><input id="plea" value={text} maxLength={200} autoComplete="off" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && text.trim()) judge(text); }} /><button onClick={() => { if (text.trim()) judge(text); }}>Say it</button></div></div><p role="status">{note}</p></div></>;
}

export function PuzzleCard({ puzzle: p, done }: { puzzle: Puzzle; done: Done }) {
  const kid = useGame((s) => s.kid);
  useEffect(() => { if (p.kind === "listen") void say(p.word.hi, "yadav").catch(() => {}); }, [p]);
  if (p.kind === "order") return <Order p={p} done={done} />;
  if (p.kind === "say") return <Say p={p} done={done} />;
  if (p.kind === "missing") return <><p>Which word is missing? <b>“{p.english}”</b></p><div className="tiles built">{p.words.map((w, i) => (i === p.gap ? <span key={i} className="tile gap"><b>?</b></span> : <Tile key={i} w={w} />))}</div><Choose options={p.options} answer={p.words[p.gap]} show="native" done={done} /></>;
  if (p.kind === "listen") return <><p>What did the Inspector say?</p><div className="row center"><button onClick={() => void say(p.word.hi, "yadav", true).catch(() => {})}>Hear it again</button></div><Choose options={p.options} answer={p.word} show="english" done={done} /></>;
  return <><p>What does this mean?</p><button className="tile lone" onClick={() => void say(p.word.hi, kid).catch(() => {})}><b lang={LANGUAGE.id}>{p.word.hi}</b><span>{p.word.roman}</span></button><Choose options={p.options} answer={p.word} show="english" done={done} /></>;
}
