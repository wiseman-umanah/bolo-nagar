import { useState } from "react";
import { missionText, shareLink, shareMission } from "@/lib/share";
/** Tell friends you finished a mission, and send them the game. */
export function ShareMission({ mission, words, picture }: { mission: number; words: number; picture: () => HTMLCanvasElement | null }) {
  const [open, setOpen] = useState(false), [note, setNote] = useState(""), text = missionText(mission, words), full = `${text}${shareLink() ? ` ${shareLink()}` : ""}`;
  const start = async () => { if (!(await shareMission(text, picture()))) setOpen(true); };
  const copy = async () => { try { await navigator.clipboard.writeText(full); setNote("Copied. Paste it anywhere"); } catch { setNote("Your browser didn't allow copying"); } };
  return (
    <div className="share">
      <button className="hot" onClick={() => void start()}>Share: I finished Mission {mission}!</button>
      {open && <div className="sharebox"><p>{full}</p><div className="row"><a className="button" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(full)}`}>WhatsApp</a><a className="button" target="_blank" rel="noreferrer" href={`https://x.com/intent/post?text=${encodeURIComponent(full)}`}>X</a><button onClick={() => void copy()}>Copy</button><span role="status">{note}</span></div></div>}
    </div>
  );
}
