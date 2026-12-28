import { useGame } from "@/store/game";
import { AreaName } from "./AreaName";
import { MiniMap } from "./MiniMap";
import { Prompt } from "./Prompt";
import { QuestPanel } from "./QuestPanel";
import { RideBar } from "./RideBar";
import { StatusBar } from "./StatusBar";
import { TaxiCard } from "./TaxiCard";
import { Toast } from "./Toast";
import { TouchControls } from "./TouchControls";
import { LANGUAGE } from "@/lib/lingo";
import { useTouch } from "@/lib/touch";

export function Hud() {
  const lesson = useGame((s) => s.lesson), talking = useGame((s) => s.talking), connected = useGame((s) => s.connected), touch = useTouch(), indoors = useGame((s) => s.room !== null);
  return (
    <div className={`hud ${touch ? "touch" : ""}`} data-talking={talking}>
      <QuestPanel /><StatusBar />
      {!indoors && <div className="corner"><MiniMap /></div>}
      <RideBar /><TaxiCard /><AreaName />{touch && !talking && <TouchControls />}<Prompt /><Toast />
      {lesson !== null && !talking && <p className="notice" role="status">Teaching the city {LANGUAGE.name}: {Math.round(lesson * 100)}%</p>}
      {!connected && !talking && <p className="notice">Preview: Sarvam isn't connected, so you type instead of speaking.</p>}
    </div>
  );
}
