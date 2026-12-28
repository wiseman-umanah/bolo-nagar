import { useEffect, useRef, useState } from "react";
import { PLACES } from "@/data/places";
import { drawDots } from "@/game/engine/render";
import { H, T, W, things } from "@/game/world/map";
import { mapPicture } from "@/game/world/paint";
import { say } from "@/lib/voice";
import { LANGUAGE, named, word } from "@/lib/lingo";
import { useGame } from "@/store/game";
import { Modal } from "./Modal";

/** The whole city, labelled in the language you are learning. This is how you learn the places taxi passengers ask for. */
export function TownMap() {
  const ref = useRef<HTMLCanvasElement>(null), set = useGame((s) => s.set), kid = useGame((s) => s.kid), [at, setAt] = useState<string | null>(null), close = () => set({ dialog: null }), place = PLACES.find((p) => p.id === at);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!, k = 6; g.imageSmoothingEnabled = false; g.drawImage(mapPicture, 0, 0, W * k, H * k);
    for (const th of things) { const w = th.img.width / T, big = th.img.width > 70; g.fillStyle = big ? "#c8553d" : "rgba(47,98,44,.55)"; if (big) { g.fillRect((th.x / T) * k, (th.base / T - 4) * k, w * k, 4 * k); g.fillStyle = "#e8a08a"; g.fillRect((th.x / T) * k, (th.base / T - 4) * k, w * k, 4); } else if (th.img.width > 30 && th.img.height > 38) g.fillRect((th.x / T + 0.4) * k, (th.base / T - 1.6) * k, 8, 8); }
    drawDots(g, (x) => x * k, (y) => y * k, 5);
  }, []);
  return (
    <Modal className="map" onClose={close}>
      <div className="top"><h2>The city</h2><p className="soft" role="status">{place ? <><b lang={LANGUAGE.id}>{word({ ...place, gloss: "" }).hi}</b> · {word({ ...place, gloss: "" }).roman} · {place.name}</> : "Click a name to hear it"}</p><button onClick={close}>Close</button></div>
      <div className="mapwrap"><canvas ref={ref} width={W * 6} height={H * 6} role="img" aria-label="Map of the city" />
        {PLACES.map((p) => ({ ...p, ...named(p.hi, p.roman, p.name) })).map((p) => <button key={p.id} className={at === p.id ? "on" : ""} style={{ left: `${((p.area[0] + p.area[2] / 2) / W) * 100}%`, top: `${((p.area[1] + p.area[3] / 2) / H) * 100}%` }} onClick={() => { setAt(p.id); void say(p.hi, kid).catch(() => {}); }}><span lang={LANGUAGE.id}>{p.hi}</span><small>{p.roman}</small></button>)}
      </div>
      <p className="legend"><i style={{ background: "#fff" }} />You <i style={{ background: "#d9245f" }} />Main story <i style={{ background: "#ffc629" }} />Side stories <span>Pictures of a scooter or auto show where you parked. Lost your scooter? Press <kbd>V</kbd></span></p>
    </Modal>
  );
}
