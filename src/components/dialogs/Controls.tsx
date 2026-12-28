import { useTouch } from "@/lib/touch";
import { useGame } from "@/store/game";
import { Modal } from "./Modal";

const GROUPS: { title: string; brief?: boolean; rows: [string[], string][] }[] = [
  { title: "On foot", brief: true, rows: [[["↑", "↓", "←", "→"], "Walk. WASD works too, or click where you want to go"], [["Shift"], "Run"], [["E"], "Talk, pick up, get on, open doors"], [["V"], "Call your scooter to you"]] },
  { title: "Talking", brief: true, rows: [[["Space"], "Hold it, say your line, let go"], [["E"], "Go on"], [["Esc"], "Walk away"]] },
  { title: "Driving", rows: [[["↑", "↓", "←", "→"], "Steer. Or hold the mouse or your finger where you want to go"], [["Space"], "Horn"], [["R"], "Change the radio station"], [["T"], "Start a taxi shift, in the auto"], [["E"], "Get out"]] },
  { title: "Menus", rows: [[["M"], "Map"], [["N"], "Notebook"], [["B"], "Shop"], [["L"], "Change language"], [["C"], "These controls"]] },
];
const TOUCH: typeof GROUPS = [
  { title: "On foot", brief: true, rows: [[["Left thumb"], "Put it anywhere on the left and slide to walk. Push all the way to run"], [["Big button"], "Talk, pick up, get on"], [["Tap"], "Tap a place to walk there"]] },
  { title: "Talking", brief: true, rows: [[["Hold to talk"], "Hold it, say your line, let go"]] },
  { title: "Driving", rows: [[["Left thumb"], "Steer. Push further to go faster"], [["Right side"], "Horn, radio, taxi and get out"]] },
];
export function ControlList({ brief = false }: { brief?: boolean }) {
  const touch = useTouch(), groups = touch ? TOUCH : GROUPS;
  return <div className={`controls ${touch ? "touch" : ""}`}>{groups.filter((g) => !brief || g.brief).map((g) => <section key={g.title}><h3>{g.title}</h3><dl>{g.rows.map(([keys, what]) => <div key={what}><dt>{keys.map((k) => <kbd key={k}>{k}</kbd>)}</dt><dd>{what}</dd></div>)}</dl></section>)}</div>;
}
export function Controls() {
  const set = useGame((s) => s.set), close = () => set({ dialog: null });
  return <Modal className="wide" onClose={close}><h2>Controls</h2><ControlList /><button className="hot" onClick={close}>Back to the city</button></Modal>;
}
