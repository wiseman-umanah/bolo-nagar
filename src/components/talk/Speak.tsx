import { useState } from "react";
import { isTouch } from "@/lib/touch";
import { shareVoice } from "@/lib/share";
import { closeTalk, goOn, startMic, typeLine, useTalk } from "@/store/talk";
import { MicButton } from "../MicButton";
/** The right-hand side of a conversation: speak, type, or move on. */
export function Speak() {
  const t = useTalk(), [text, setText] = useState(""), canSpeak = t.words.length > 0 && !t.passed, typing = t.typing && canSpeak, send = () => { if (typeLine(text)) setText(""); };
  return (
    <div className="speak">
      {canSpeak && <MicButton recording={t.recording} stream={t.stream} disabled={t.busy} start={startMic} />}
      {t.passed && <button className="hot big" onClick={goOn} autoFocus={false}>Go on</button>}
      <p role="status">{t.status}</p>
      {canSpeak && !typing && <button className="plain" onClick={() => useTalk.setState({ typing: true })}>No mic? Type it</button>}
      {typing && <div className="typing"><label htmlFor="line">Type what you'd say</label><div><input id="line" value={text} maxLength={200} autoComplete="off" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} /><button onClick={send} disabled={t.busy}>Say it</button></div></div>}
      {t.passed && t.voiceNote && <button className="plain" onClick={() => void shareVoice(t.voiceNote!)}>Keep my recording</button>}
      {(!t.police || t.passed) && <button className="plain" onClick={closeTalk}>Walk away{!isTouch() && " (Esc)"}</button>}
    </div>
  );
}
