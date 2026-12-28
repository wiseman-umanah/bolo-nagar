import { LANGUAGE } from "@/lib/lingo";
import { say } from "@/lib/voice";
import { useGame } from "@/store/game";
import { Modal } from "./Modal";
export function Notebook() {
  const { words, kid, set } = useGame(), list = Object.values(words), close = () => set({ dialog: null });
  return (
    <Modal className="wide" onClose={close}>
      <h2>Your notebook</h2><p className="soft">{list.length ? "Click a word to hear it. Squares fill up as you say it clearly." : "Say a word clearly and it's yours. It will appear here."}</p>
      <ul className="book">{list.map((w) => <li key={w.hi}><button onClick={() => void say(w.hi, kid).catch(() => {})}><b lang={LANGUAGE.id}>{w.hi}</b>{w.roman}<small>{w.gloss}</small><span className="level" aria-label={`Said clearly ${w.n} times`}>{[1, 2, 3, 4].map((n) => <i key={n} className={w.n >= n ? "on" : ""} />)}</span></button></li>)}</ul>
      <button onClick={close}>Close</button>
    </Modal>
  );
}
