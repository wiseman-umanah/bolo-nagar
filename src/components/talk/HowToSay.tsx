import { useState } from "react";
import { teach } from "@/store/talk";
import { Modal } from "../dialogs/Modal";
export function HowToSay({ close }: { close: () => void }) {
  const [text, setText] = useState(""), [note, setNote] = useState(""), [busy, setBusy] = useState(false);
  const go = async () => { if (!text.trim() || busy) return; setBusy(true); setNote("Finding the words..."); try { await teach(text.trim()); close(); } catch (e) { setNote((e as Error).message); setBusy(false); } };
  return <Modal onClose={close}><h2>What do you want to say?</h2><label htmlFor="how">Write it in English</label><input id="how" value={text} maxLength={120} autoComplete="off" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void go(); }} /><p className="note" role="alert">{note}</p><div className="row"><button className="hot" disabled={busy} onClick={() => void go()}>Teach me</button><button onClick={close}>Cancel</button></div></Modal>;
}
