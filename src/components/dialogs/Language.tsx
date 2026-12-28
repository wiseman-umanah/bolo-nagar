import { useEffect, useState } from "react";
import { LANGUAGES } from "@/data/languages";
import { LANGUAGE, changeLanguage, readyMade } from "@/lib/lingo";
import { useGame } from "@/store/game";
import { Modal } from "./Modal";

/** Choose what the city speaks. Hindi is built in; Sarvam puts everything else into the language you pick. */
export function LanguagePicker({ keep }: { keep?: () => void }) {
  const connected = useGame((s) => s.connected), [ready, setReady] = useState<string[]>([]);
  useEffect(() => { void readyMade.then(setReady); }, []);
  return (
    <fieldset className="languages"><legend>What do you want to learn?</legend>
      <div>{LANGUAGES.map((l) => { const on = l.id === LANGUAGE.id, open = l.id === "hi" || connected || ready.includes(l.id); return <button key={l.id} type="button" aria-pressed={on} disabled={!open && !on} onClick={() => { if (on) return; keep?.(); useGame.getState().save(); changeLanguage(l.id); }}><b lang={l.id}>{l.native}</b><small>{l.name}</small></button>; })}</div>
      {!connected && <p className="soft">Hindi works in this preview. The others open once Sarvam is connected.</p>}
    </fieldset>
  );
}
export function LanguageDialog() {
  const close = () => useGame.getState().set({ dialog: null });
  return <Modal className="wide" onClose={close}><h2>Language</h2><p className="soft">Nani, the shopkeepers, the police and even the map will switch. Each language keeps its own story, words and money, so you can come back to this one.</p><LanguagePicker /><button onClick={close}>Close</button></Modal>;
}
