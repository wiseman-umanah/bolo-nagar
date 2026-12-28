import { useCallback, useEffect, useRef, useState } from "react";
import { audio, hush, stopRecording } from "@/lib/voice";
import { LANGUAGE } from "@/lib/lingo";
import { useGame, type ArcadeName } from "@/store/game";
import { Modal } from "../dialogs/Modal";
import { ChaiRush } from "./ChaiRush";
import { Cricket } from "./Cricket";
import { Pairs } from "./Pairs";
import { pitch, stallScene, templeScene } from "./scenes";
import { player } from "@/game/engine/sim";

/** What each game tells the frame around it. */
export interface ArcadeProps { stage: () => CanvasRenderingContext2D; bar: (share: number) => void; earn: (points: number, rupees: number) => void; lose: () => number; over: (why: string) => void }

const GAMES: Record<ArcadeName, { title: string; unit: string; lives: boolean; help: string; Play: (p: ArcadeProps) => React.ReactNode }> = {
  cricket: { title: "Word cricket", unit: "Runs", lives: true, help: `Pinky bowls you a meaning. Say the word in ${LANGUAGE.name} before the ball arrives. Fast and clear is a six!`, Play: Cricket },
  chai: { title: "Raju's chai rush", unit: "Served", lives: true, help: `Customers order in ${LANGUAGE.name}. Listen, then make exactly what they asked for before they lose patience.`, Play: ChaiRush },
  pairs: { title: "Dada's matching pairs", unit: "Pairs", lives: false, help: `Find the ${LANGUAGE.name} word and its meaning. Fewer turns earns more. The boards never run out.`, Play: Pairs },
};

export function Arcade() {
  const id = useGame((s) => s.arcade), { title, unit, lives: hasLives, help, Play } = GAMES[id];
  const canvas = useRef<HTMLCanvasElement>(null), fill = useRef<HTMLElement>(null), left = useRef(3), total = useRef({ score: 0, pay: 0, top: 0 });
  const [round, setRound] = useState(0), [score, setScore] = useState(0), [lives, setLives] = useState(3), [ended, setEnded] = useState("");
  const stage = useCallback(() => { const g = canvas.current!.getContext("2d")!; g.imageSmoothingEnabled = false; return g; }, []);
  const bar = useCallback((share: number) => { if (fill.current) fill.current.style.width = `${Math.max(0, Math.min(1, share)) * 100}%`; }, []);
  const earn = useCallback((points: number, rupees: number) => { const t = total.current; t.score += points; t.pay += rupees; t.top = Math.max(t.top, t.score); setScore(t.score); }, []);
  const lose = useCallback(() => { left.current -= 1; setLives(left.current); return left.current; }, []);
  const over = useCallback((why: string) => { setEnded(why); setRound((r) => -Math.abs(r)); bar(0); }, [bar]);
  useEffect(() => { const g = stage(); if (id === "cricket") pitch(g, player.sheet, 0); else if (id === "chai") stallScene(g); else templeScene(g, player.sheet); }, [id, stage]);
  const start = () => { audio(); left.current = 3; total.current.score = 0; setScore(0); setLives(3); setEnded(""); setRound((r) => Math.abs(r) + 1); };
  const leave = () => { stopRecording(); hush(); const g = useGame.getState(), t = total.current; g.set({ dialog: null, money: g.money + t.pay, best: { ...g.best, [id]: Math.max(g.best[id] ?? 0, t.top) } }); if (t.pay) g.notify(`You earned ₹${t.pay}`); g.save(); };
  const best = Math.max(useGame.getState().best[id] ?? 0, total.current.top);
  return (
    <Modal className="arcade" onClose={leave}>
      <div className="top"><h2>{title}</h2><span className="score">{unit} {score}{hasLives && <span aria-label={`${lives} lives left`}> {"♥".repeat(lives)}{"♡".repeat(3 - lives)}</span>}</span><button onClick={leave}>Leave game</button></div>
      <canvas ref={canvas} width={240} height={84} className="stage" aria-hidden /><div className="bar"><i ref={fill} /></div>
      {round > 0 ? <Play key={round} stage={stage} bar={bar} earn={earn} lose={lose} over={over} /> : (
        <div className="ask">{ended ? <><p>{ended}</p><strong>{score > 0 && score >= best ? `New best: ${score}!` : `${unit}: ${score}`}</strong><p>You've earned ₹{total.current.pay} so far.</p></> : <><p>{help}</p>{best > 0 && <p>Your best: {best}</p>}</>}<button className="hot big" onClick={start}>{ended ? "Play again" : "Start"}</button></div>
      )}
    </Modal>
  );
}
