import { useEffect, useRef, useState } from "react";
import { actions } from "@/game/engine";
import { view } from "@/game/engine/sim";
import { useGame } from "@/store/game";
import { Joystick } from "./Joystick";

/** Phone controls: left thumb moves, right thumb acts. */
export function TouchControls() {
  const vehicle = useGame((s) => s.vehicle), playing = useGame((s) => !s.dialog), indoors = useGame((s) => s.room !== null), act = useRef<HTMLButtonElement>(null), [hint, setHint] = useState(true);
  useEffect(() => { view.actionEl = act.current; return () => { view.actionEl = null; }; }, [vehicle, playing]);
  if (!playing) return null;
  return (
    <>
      <Joystick />
      {!vehicle && <div className="thumbs">{!indoors && <button className="round small-round" onClick={actions.callScooter}>Scooter</button>}<button ref={act} className="round" data-idle="true" onClick={() => view.near?.act()}>Talk</button></div>}
      {hint && <p className="turnphone panel">Turn your phone sideways for the best view.<button className="plain" onClick={() => setHint(false)}>OK</button></p>}
    </>
  );
}
