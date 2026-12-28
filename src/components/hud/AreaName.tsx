import { PLACES } from "@/data/places";
import { ROOMS } from "@/data/rooms";
import { LANGUAGE, word } from "@/lib/lingo";
import { useGame } from "@/store/game";
/** The name of the district you just entered. */
export function AreaName() {
  const area = useGame((s) => s.area), taxi = useGame((s) => s.taxi), room = useGame((s) => s.room), place = room ? ROOMS.find((r) => r.id === room) : PLACES.find((p) => p.id === area); if (!place) return null; const w = word({ hi: place.hi, roman: place.roman, gloss: place.name });
  return <p key={place.id} className="area" role="status"><span lang={LANGUAGE.id}>{w.hi}</span><small>{w.roman}{!taxi && ` · ${place.name}`}</small></p>;
}
