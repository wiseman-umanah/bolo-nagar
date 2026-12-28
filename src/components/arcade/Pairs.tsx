import { LANGUAGE } from "@/lib/lingo";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Word } from "@/data/types";
import { say, sounds } from "@/lib/voice";
import { useGame } from "@/store/game";
import type { ArcadeProps } from "./Arcade";
import { drawWords, wait } from "./words";

interface Card { word: Word; text: string; native: boolean }
const deal = (count: number): Card[] => drawWords(count).flatMap((word): Card[] => [{ word, text: word.hi, native: true }, { word, text: word.gloss, native: false }]).map((c) => [Math.random(), c] as const).sort((a, b) => a[0] - b[0]).map(([, c]) => c);

/** Reading practice: match the script to its meaning. */
export function Pairs({ bar, earn }: ArcadeProps) {
  const [board, setBoard] = useState(1), [cards, setCards] = useState(() => deal(6)), [open, setOpen] = useState<number[]>([]), [got, setGot] = useState<Set<number>>(new Set()), [note, setNote] = useState("Turn over two cards");
  const turns = useRef(0), busy = useRef(false), live = useRef(true); useEffect(() => { live.current = true; return () => { live.current = false; }; }, []); useEffect(() => bar(got.size / cards.length), [bar, got, cards]);
  const flip = useCallback(async (i: number) => {
    if (busy.current || open.includes(i) || got.has(i)) return; const card = cards[i], now = [...open, i]; setOpen(now); if (card.native) void say(card.word.hi, "dada").catch(() => {}); if (now.length < 2) return;
    turns.current++; const [a, b] = now; if (cards[a].word !== cards[b].word) { busy.current = true; await wait(1100); busy.current = false; if (live.current) setOpen([]); return; }
    const all = new Set([...got, a, b]), w = card.word; setGot(all); setOpen([]); earn(1, 0); useGame.getState().learn(w); sounds.coin(); setNote(`${w.hi} · ${w.roman} · ${w.gloss}`); if (all.size < cards.length) return;
    const pay = Math.max(10, 40 - Math.max(0, turns.current - cards.length / 2) * 2); earn(0, pay); setNote(`Cleared in ${turns.current} turns! ₹${pay}`); busy.current = true; await wait(1900); busy.current = false; if (!live.current) return;
    turns.current = 0; setBoard(board + 1); setCards(deal(board >= 2 ? 8 : 6)); setGot(new Set()); setNote("Turn over two cards");
  }, [board, cards, earn, got, open]);
  return (
    <>
      <p className="center">Board {board}</p>
      <div className="cards">{cards.map((c, i) => { const up = open.includes(i), done = got.has(i); return <button key={`${board}-${i}`} className={done ? "got" : up ? "up" : ""} lang={c.native && (up || done) ? LANGUAGE.id : undefined} aria-label={up || done ? c.text : `Card ${i + 1}, face down`} onClick={() => void flip(i)}>{up || done ? c.text : ""}</button>; })}</div>
      <p className="center" role="status">{note}</p>
    </>
  );
}
