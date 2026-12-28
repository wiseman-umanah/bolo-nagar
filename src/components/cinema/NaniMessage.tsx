import { portrait } from "@/game/art/portraits";
import { emit } from "@/game/signals";
import { CLUE_WORDS, PHRASES } from "@/data/phrases";
import { parseWord } from "@/data/types";
import { LANGUAGE, line, word } from "@/lib/lingo";
import { say } from "@/lib/voice";
import { PixelPic } from "../PixelPic";

const FACE = portrait("nani", "happy");
/** Nani's text message is your first clue: you find her house by understanding it. */
export function NaniMessage() {
  const [text, roman] = line(PHRASES.clue);
  return (
    <section className="phone" aria-label="A message from Nani">
      <header><PixelPic img={FACE} scale={1} /><b>Nani</b><small>now</small></header>
      <p className="msg"><b lang={LANGUAGE.id}>{text}</b><span>{roman}</span></p>
      <ul>{CLUE_WORDS.map((w) => word(parseWord(w, "m"))).map((w) => <li key={w.gloss}><b lang={LANGUAGE.id}>{w.hi}</b> {w.roman}<small>{w.gloss}</small></li>)}</ul>
      <div className="row"><button onClick={() => void say(text, "nani", true).catch(() => {})}>Hear it</button><button className="hot" onClick={() => emit("endArrival")}>Find her house</button></div>
    </section>
  );
}
