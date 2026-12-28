import { LANGUAGE } from "@/lib/lingo";
import { useState } from "react";
import { isStranger, personOf } from "@/data/strangers";
import { FINE, useGame, type ArcadeName } from "@/store/game";
import { closeTalk, hearMyLine, isHidden, npcSays, revealWords, skipBeat, useTalk } from "@/store/talk";
import { HowToSay } from "./HowToSay";
import { Portrait } from "./Portrait";
import { Speak } from "./Speak";
import { WordTiles } from "./WordTiles";

const GAMES: Record<string, [ArcadeName, string]> = { pinky: ["cricket", "Play word cricket"], raju: ["chai", "Work the chai stall"], dada: ["pairs", "Play matching pairs"] };

export function TalkPanel() {
  const t = useTalk(), connected = useGame((s) => s.connected), money = useGame((s) => s.money), [asking, setAsking] = useState(false); if (!t.npc) return null;
  const person = personOf(t.npc), game = t.free ? GAMES[t.npc] : undefined;
  return (
    <section className="panel talk" aria-label={`Talking to ${person.name}`}>
      <Portrait id={t.npc} name={person.name} />
      <div className="speech">
        <div aria-live="polite"><p className="hi" lang={LANGUAGE.id}>{t.line[0]}</p><p className="ro">{t.line[1]}</p><p className="soft">{t.line[2]}</p></div>
        <p className="turn">{t.prompt}</p>
        <WordTiles />
        {t.meaning && <p className="soft">“{t.meaning}”</p>}
        <div className="row small">
          <button onClick={() => void npcSays()}>Repeat that</button>
          {t.words.length > 0 && <><button onClick={() => void hearMyLine()}>Hear my line</button><button onClick={() => void hearMyLine(true)}>Slowly</button></>}
          {t.words.some(isHidden) && <button onClick={revealWords}>Show hidden words</button>}
          {t.free && connected && t.npc !== "cow" && <button onClick={() => setAsking(true)}>How do I say...?</button>}
          {t.beat && !t.passed && <button onClick={skipBeat}>{t.police ? (money < FINE ? "Can't pay. Go to the lock-up" : `Pay ₹${FINE} fine`) : t.beat.skip ?? (isStranger(t.npc) ? "Ask something else" : "Skip")}</button>}
          {game && <button className="hot" onClick={() => { closeTalk(); useGame.getState().set({ dialog: "arcade", arcade: game[0] }); }}>{game[1]}</button>}
        </div>
      </div>
      <Speak />
      {asking && <HowToSay close={() => setAsking(false)} />}
    </section>
  );
}
