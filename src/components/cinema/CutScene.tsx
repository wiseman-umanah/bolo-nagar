import { useEffect } from "react";
import { emit } from "@/game/signals";
import { PHRASES } from "@/data/phrases";
import { LANGUAGE, line } from "@/lib/lingo";
import { say } from "@/lib/voice";
import { useGame } from "@/store/game";
import { NaniMessage } from "./NaniMessage";

/** Black bars, the title and the subtitles over the arrival movie. */
export function CutScene() {
  const scene = useGame((s) => s.cutscene), message = scene?.message;
  useEffect(() => { const key = (e: KeyboardEvent) => { if (["Escape", "Space", "Enter"].includes(e.code) && !message) { e.preventDefault(); emit("skipArrival"); } }; addEventListener("keydown", key); return () => removeEventListener("keydown", key); }, [message]);
  useEffect(() => { if (message) void say(line(PHRASES.clue)[0], "nani").catch(() => {}); }, [message]);
  if (!scene) return null;
  return (
    <div className="movie">
      <div className="matte top-bar" /><div className="matte bottom-bar">{scene.caption && <p key={scene.caption[0]} role="status"><b lang={LANGUAGE.id}>{scene.caption[0]}</b><span>{scene.caption[1]}</span><i>{scene.caption[2]}</i></p>}</div>
      {scene.title && <div className="titlecard"><h1><span lang="hi">बोलो नगर</span>Bolo Nagar</h1><p>The city that makes you speak</p></div>}
      {message ? <NaniMessage /> : <button className="skipmovie" onClick={() => emit("skipArrival")}>Skip</button>}
    </div>
  );
}
