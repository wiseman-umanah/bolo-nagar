import { actions } from "@/game/engine";
import { STATIONS } from "@/lib/radio";
import { useGame } from "@/store/game";
/** Buttons you only need behind the wheel. */
export function RideBar() {
  const vehicle = useGame((s) => s.vehicle), taxi = useGame((s) => s.taxi), station = useGame((s) => s.station), talking = useGame((s) => s.talking);
  if (!vehicle || talking) return null;
  return (
    <div className="ride row">
      <button onClick={actions.horn}>Horn <kbd>Space</kbd></button>
      <button onClick={actions.radio}>{STATIONS[station]} <kbd>R</kbd></button>
      {vehicle === "auto" && !taxi && <button className="hot" onClick={actions.taxi}>Start taxi shift <kbd>T</kbd></button>}
      <button onClick={actions.getOut}>Get out <kbd>E</kbd></button>
    </div>
  );
}
