import { useEffect, useState } from "react";
import { opening } from "@/data/lessons";
import { LANGUAGE, isHindi, readyMade } from "@/lib/lingo";
import { LanguagePicker } from "./Language";
import { sheet } from "@/game/art/people";
import type { Kid } from "@/data/types";
import { goFullScreen, isTouch } from "@/lib/touch";
import { audio } from "@/lib/voice";
import { emit } from "@/game/signals";
import { eraseSave, rememberName, useGame } from "@/store/game";
import { fetchLines, useTalk } from "@/store/talk";
import { PixelPic } from "../PixelPic";
import { ControlList } from "./Controls";
import { Modal } from "./Modal";

export function Intro() {
  const game = useGame(), [name, setName] = useState(game.name), [kid, setKid] = useState<Kid>(game.kid), [sure, setSure] = useState(false);
  const [busy, setBusy] = useState<string | null>(null), [ready, setReady] = useState<string[]>([]); useEffect(() => { void readyMade.then(setReady); }, []);
  const locked = !isHindi && !game.connected && !ready.includes(LANGUAGE.id);
  const begin = async () => {
    if (busy !== null && !busy.startsWith("!")) return; audio();
    try { await fetchLines(opening(kid), (p) => setBusy(`Teaching the city ${LANGUAGE.name}... ${Math.round(p * 100)}%`)); } catch (e) { return setBusy(`!${(e as Error).message}`); }
    start();
  };
  const start = () => { audio(); if (isTouch()) void goFullScreen(); game.set({ name: name.trim(), kid, playing: true, dialog: game.jail ? "jail" : null }); if (!game.connected) useTalk.setState({ typing: true }); if (game.hasSave) game.notify(`Welcome back. It's Day ${game.day}`); else emit("arrive"); game.save(); };
  return (
    <Modal className="intro" locked>
      <h1>Bolo Nagar <span lang="hi">बोलो नगर</span></h1>
      <p>You've come to stay with your Nani in Bolo Nagar, the city that makes you speak. Nobody here knows English. Walk it, drive it, get chased around it. The only way to get anything done is to <b>say it in {LANGUAGE.name}, out loud</b>.</p>
      <div className="intro-grid">
        <div>
          <label htmlFor="name">Your name</label><input id="name" value={name} maxLength={20} autoComplete="off" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !locked) void begin(); }} />
          <fieldset><legend>Who are you?</legend>{([["m", "boy", "Her grandson"], ["f", "girl", "Her granddaughter"]] as const).map(([k, who, label]) => <label key={k} className="pick"><input type="radio" name="kid" checked={kid === k} onChange={() => setKid(k)} /><PixelPic img={sheet(who).down[0]} scale={3} />{label}</label>)}</fieldset>
        </div>
        <ControlList brief />
      </div>
      <LanguagePicker keep={() => rememberName(name.trim())} />
      <p className="soft saves">Your progress saves by itself in this browser: story, words, money, and where you parked.</p>
      <button className="hot big" disabled={locked} onClick={() => void begin()}>{locked ? `${LANGUAGE.name} needs Sarvam to be connected` : busy ? (busy.startsWith("!") ? `${busy.slice(1)} Tap to retry` : busy) : game.hasSave ? `Continue Day ${game.day}` : "Start the journey"}</button>
      {game.hasSave && <button className="plain center" onClick={() => { if (!sure) return setSure(true); eraseSave(); location.reload(); }}>{sure ? "This erases your progress. Click again to do it" : "Start over from Day 1"}</button>}
    </Modal>
  );
}
