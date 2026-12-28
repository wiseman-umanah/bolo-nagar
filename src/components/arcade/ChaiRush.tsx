import { useCallback, useEffect, useRef, useState } from "react";
import { PEOPLE } from "@/data/people";
import { ORDER } from "@/data/lessons";
import { parseWord } from "@/data/types";
import { LANGUAGE, isHindi, word } from "@/lib/lingo";
import { say, sounds } from "@/lib/voice";
import type { ArcadeProps } from "./Arcade";
import { stallScene } from "./scenes";
import { useCountdown } from "./useCountdown";
import { rand, wait } from "./words";

/** Hindi joins the words its own way; other languages say them in a plain list. */
const parts = (list: string[]) => list.map((w) => word(parseWord(w, "m"))), COUNT = () => parts(ORDER.count), KIND = () => parts(ORDER.kind), SUGAR = () => parts(ORDER.sugar), VAALI = ["अदरक वाली", "इलायची वाली", "मसाले वाली"], FLAVOUR = ["Ginger", "Cardamom", "Spice"], AMOUNT = ["Less", "More", "None"];
const ROWS: [string, string[]][] = [["Glasses", ["1", "2", "3", "4", "5"]], ["Flavour", FLAVOUR], ["Sugar", AMOUNT]];
const CUSTOMERS = ["kamla", "verma", "salim", "dada", "nani", "pinky", "bunty", "meena", "kishan"];
interface Order { n: number; who: string; want: number[]; hi: string; roman: string }

/** Listening practice: understand the order, then make it. */
export function ChaiRush({ stage, bar, earn, lose, over }: ArcadeProps) {
  const [order, setOrder] = useState<Order | null>(null), [picks, setPicks] = useState<(number | null)[]>([null, null, null]), [shown, setShown] = useState(false), [spoken, setSpoken] = useState(true), [closed, setClosed] = useState(false), [note, setNote] = useState(""), [clock, setClock] = useState<number | null>(null);
  const live = useRef(true), n = useRef(0), peeked = useRef(false), last = useRef("");
  const next = useCallback(async () => {
    if (!live.current) return; const want = [5, 3, 3].map((k) => Math.floor(Math.random() * k)), who = rand(CUSTOMERS.filter((c) => c !== last.current)), [a, b, c] = want; last.current = who; n.current++; peeked.current = false;
    const n1 = COUNT()[a], k = KIND()[b], s = SUGAR()[c], tea = word(parseWord(ORDER.tea, "m")), o: Order = { n: n.current, who, want, hi: isHindi ? `${n1.hi} ${VAALI[b]} चाय, ${s.hi}!` : `${tea.hi}: ${n1.hi}, ${k.hi}, ${s.hi}!`, roman: isHindi ? `${n1.roman} ${k.roman} vaali chaay, ${s.roman}!` : `${tea.roman}: ${n1.roman}, ${k.roman}, ${s.roman}!` };
    setOrder(o); setPicks([null, null, null]); setShown(false); setSpoken(true); setClosed(false); setNote("Listen carefully"); stallScene(stage(), who); bar(1);
    const heard = await say(o.hi, who).catch(() => false); if (!live.current || n.current !== o.n) return; if (!heard) { setSpoken(false); setShown(true); setNote("Read the order"); } setClock(o.n);
  }, [bar, stage]);
  useEffect(() => { live.current = true; void next(); return () => { live.current = false; }; }, [next]);
  const wrong = async (why: string) => { if (!order || closed) return; setClosed(true); setClock(null); setShown(true); const left = lose(), [a, b, c] = order.want; sounds.lose(); stallScene(stage(), order.who, "bad"); setNote(`${why} It was ${a + 1} ${FLAVOUR[b].toLowerCase()}, ${AMOUNT[c].toLowerCase()} sugar.`); await wait(3200); if (live.current) { if (left > 0) void next(); else over("Raju needs his stall back!"); } };
  const serve = async () => { if (!order || closed) return; if (!picks.every((p, i) => p === order.want[i])) return void wrong("That's not what they asked for."); const pay = peeked.current ? 4 : 8; setClosed(true); setClock(null); setShown(true); earn(1, pay); sounds.win(); stallScene(stage(), order.who, "good"); setNote(`Perfect! ₹${pay}`); await wait(1400); void next(); };
  useCountdown(clock, Math.max(9000, 24000 - (order?.n ?? 0) * 900), (p) => bar(1 - p), () => void wrong("They got tired of waiting."));
  if (!order) return null;
  return (
    <>
      <div className="ask" aria-live="polite"><p>{PEOPLE[order.who].name} orders:</p><strong lang={LANGUAGE.id}>{shown ? order.hi : "..."}</strong>{shown && <p>{order.roman}</p>}</div>
      {ROWS.map(([label, options], r) => <div key={label} className="choose" role="group" aria-label={label}><span>{label}</span>{options.map((o, i) => <button key={o} aria-pressed={picks[r] === i} disabled={closed} onClick={() => setPicks(picks.map((p, k) => (k === r ? i : p)))}>{o}</button>)}</div>)}
      <div className="choose"><button className="hot" disabled={closed || picks.includes(null)} onClick={() => void serve()}>Serve</button>{spoken && <button disabled={closed} onClick={() => void say(order.hi, order.who, true).catch(() => {})}>Say it again</button>}{!shown && <button onClick={() => { peeked.current = true; setShown(true); }}>Show the words</button>}</div>
      <p className="center" role="status">{note}</p>
    </>
  );
}
