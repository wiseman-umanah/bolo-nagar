import { useCallback, useEffect, useRef, useState } from "react";
import { newPuzzle, type Puzzle } from "@/data/puzzles";
import { PHRASES } from "@/data/phrases";
import { line } from "@/lib/lingo";
import type { Word } from "@/data/types";
import { isConnected, sounds } from "@/lib/voice";
import { PUZZLE_CUT, serveTime, useGame } from "@/store/game";
import { Modal } from "../dialogs/Modal";
import { Cell } from "./Cell";
import { PuzzleCard } from "./PuzzleCard";

const clock = (m: number) => `${Math.floor(m / 60)}h ${String(Math.ceil(m % 60)).padStart(2, "0")}m`;

/** Wait out the sentence, or solve language puzzles to leave sooner. Refreshing the page doesn't get you out. */
export function Jail() {
  const jail = useGame((s) => s.jail), kid = useGame((s) => s.kid), [puzzle, setPuzzle] = useState<Puzzle>(() => newPuzzle(kid, isConnected())), [n, setN] = useState(0), [note, setNote] = useState(""), [happy, setHappy] = useState(false), pause = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => { let ticks = 0; const id = setInterval(() => { const g = useGame.getState(); g.set({ minutes: (g.minutes + 1) % 1440 }); serveTime(1); if (++ticks % 10 === 0) useGame.getState().save(); }, 500); return () => { clearInterval(id); clearTimeout(pause.current); }; }, []);
  const done = useCallback((right: boolean, words: Word[]) => {
    if (right) { sounds.win(); words.forEach((w) => { if (w.gloss) useGame.getState().learn(w); }); setHappy(true); setNote(`${line(PHRASES.correct)[0]} · ${line(PHRASES.correct)[1]} · Correct!`); } else { sounds.lose(); setNote(`It's ${words[0].hi} · ${words[0].roman} · ${words[0].gloss}`); }
    pause.current = setTimeout(() => { setHappy(false); setNote(""); setPuzzle((p) => newPuzzle(kid, isConnected(), p.kind)); setN((x) => x + 1); if (right) serveTime(PUZZLE_CUT, true); }, right ? 1300 : 2300);
  }, [kid]);
  if (!jail) return null; const toGo = Math.ceil(jail.left / PUZZLE_CUT);
  return (
    <Modal className="arcade" locked>
      <div className="top"><h2>The lock-up</h2><span className="score" role="timer">{clock(jail.left)} left</span></div>
      <Cell happy={happy} /><div className="bar"><i style={{ width: `${(1 - jail.left / jail.sentence) * 100}%` }} /></div>
      <p className="soft jailhelp">You couldn't pay the fine. <b>Solve {toGo} {toGo === 1 ? "puzzle" : "puzzles"} to leave now</b>, or wait it out.</p>
      <div className="puzzle"><PuzzleCard key={n} puzzle={puzzle} done={done} /></div>
      <p className="center" role="status">{note}</p>
    </Modal>
  );
}
