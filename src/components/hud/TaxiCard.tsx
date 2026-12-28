import { LANGUAGE } from "@/lib/lingo";
import { repeatFare, showFareWords, stopTaxi } from "@/game/engine/taxi";
import { useGame } from "@/store/game";
/** The taxi job: the passenger names a place in their language, and you have to know where it is. */
export function TaxiCard() {
  const taxi = useGame((s) => s.taxi), talking = useGame((s) => s.talking); if (!taxi || talking) return null;
  return (
    <section className="panel taxi" aria-label="Taxi shift">
      {taxi.phase === "waiting" ? <p><b>Pick up your passenger.</b> Follow the blue arrow and slow down beside them.</p> : (
        <>
          <p className="fare"><b>₹{taxi.fare}</b><span className={taxi.seconds < 10 ? "late" : ""}>{taxi.seconds}s left</span></p>
          {taxi.shown ? <p className="said"><span lang={LANGUAGE.id}>{taxi.hi}</span><small>{taxi.roman}</small></p> : <p className="said">They told you where to go. Did you catch it?</p>}
          <div className="row"><button onClick={() => repeatFare()}>Say it again</button>{!taxi.shown && <button onClick={showFareWords}>Show the words (half fare)</button>}</div>
        </>
      )}
      <p className="shift"><span>{taxi.trips} {taxi.trips === 1 ? "trip" : "trips"} this shift</span><button className="plain" onClick={stopTaxi}>End shift</button></p>
    </section>
  );
}
