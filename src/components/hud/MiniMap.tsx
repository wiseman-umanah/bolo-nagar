import { useEffect, useRef } from "react";
import { actions } from "@/game/engine";
import { view } from "@/game/engine/sim";
import { useTouch } from "@/lib/touch";
import { useGame } from "@/store/game";

export function MiniMap() {
  const ref = useRef<HTMLCanvasElement>(null), stars = useGame((s) => s.stars), onFoot = useGame((s) => !s.vehicle), touch = useTouch();
  useEffect(() => { view.minimap = ref.current; return () => { view.minimap = null; }; }, []);
  return (
    <>
      {stars > 0 && <p className="stars" role="status" aria-label={`Inspector Yadav is ${stars} out of 5 annoyed`}>{"★".repeat(stars)}<span>{"★".repeat(5 - stars)}</span></p>}
      <button className="minimap" onClick={() => actions.toggle("map")} aria-label="Open the map"><canvas ref={ref} width={96} height={72} /></button>
      {onFoot && !touch && <button className="call" onClick={actions.callScooter}>Call scooter <kbd>V</kbd></button>}
    </>
  );
}
