import { useEffect, useRef } from "react";
import { sheet } from "@/game/art/people";
import { portrait } from "@/game/art/portraits";
import { INK } from "@/game/art/raster";
import { download } from "@/lib/share";
import { PHRASES } from "@/data/phrases";
import { LANGUAGE, line } from "@/lib/lingo";
import { sounds } from "@/lib/voice";
import { finishedWith, sleep, useGame } from "@/store/game";
import { ShareMission } from "../ShareMission";
import { Modal } from "./Modal";
/** The certificate at the end of a day's story. */
export function DayEnd() {
  const ref = useRef<HTMLCanvasElement>(null), { day, set, notify } = useGame();
  useEffect(() => {
    sounds.dawn(); const s = useGame.getState(), scores = Object.values(s.done).filter((v): v is number => v !== null), value = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0, sides = s.plan.sides, c = ref.current!.getContext("2d")!;
    const box = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(x, y, w, h); }, text = (t: string, x: number, y: number, size: number, col = INK, font = "Pix, Baloo, BalooIndia, sans-serif", max = 560) => { c.font = `700 ${size}px ${font}`; c.fillStyle = col; c.fillText(t, x, y, max); };
    c.imageSmoothingEnabled = false; box(0, 0, 1200, 630, "#ffc629"); box(24, 24, 1152, 582, INK); box(34, 34, 1132, 562, "#fff8ea"); box(784, 104, 332, 332, INK); c.drawImage(portrait("nani", "happy"), 792, 112, 316, 316); c.drawImage(sheet(s.kid === "f" ? "girl" : "boy").down[0], 660, 300, 108, 156);
    text("Nani Approved", 84, 154, 104, "#d9245f"); text("Bolo Nagar", 800, 520, 60, "#d9245f"); text(s.name || "Nani's favourite", 84, 226, 58); text(line(value >= 85 ? PHRASES.proud : PHRASES.happy)[0], 84, 312, 46, INK, "BalooIndia, sans-serif", 550); text(value >= 85 ? "Nani is proud of you" : "Nani is very happy", 84, 360, 32, "#6a5878", "Baloo, sans-serif");
    text(`Mission ${s.day}: ${value}% clear ${LANGUAGE.name}`, 84, 456, 46); text(`${Object.values(s.words).filter((w) => w.n > 0).length} words learned`, 84, 506, 46); text(`${sides.filter((x) => finishedWith(x.npc)).length} of ${sides.length} side stories, ₹${s.money} in your pocket`, 84, 556, 46, INK, undefined, 1000);
  }, []);
  const stay = () => { set({ dialog: null }); notify("Look up. Everyone is celebrating"); };
  return (
    <Modal className="wide" onClose={stay}><canvas ref={ref} width={1200} height={630} className="card" role="img" aria-label="Your Nani Approved certificate" />
      <h2>Mission {day} complete!</h2><p>{day === 1 ? "That was practice. Now ring the real one. From tomorrow, words you know well are hidden, so you have to remember them." : "Rest now. Tomorrow has new errands."}</p>
      <ShareMission mission={day} words={Object.values(useGame.getState().words).filter((w) => w.n > 0).length} picture={() => ref.current} />
      <div className="row"><button className="hot" onClick={sleep}>Sleep until tomorrow</button><button onClick={stay}>Stay up for the fireworks</button><button onClick={() => download(ref.current!.toDataURL("image/png"), "bolo-nagar.png")}>Save certificate</button></div>
    </Modal>
  );
}
