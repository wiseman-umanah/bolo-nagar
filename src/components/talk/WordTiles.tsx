import { LANGUAGE } from "@/lib/lingo";
import { isHidden, useTalk } from "@/store/talk";
/** The line to say, one tile per word. Tiles turn green, yellow or pink once you've spoken. */
export function WordTiles() {
  const { words, marks } = useTalk(); useTalk((s) => s.shown);
  return (
    <div className="words">
      {words.map((w, i) => isHidden(w) ? <div key={i} className="word recall"><b>?</b><small>{w.gloss}</small></div> : (
        <div key={i} className={`word ${marks?.[i] ?? ""}`}><b lang={LANGUAGE.id}>{w.hi}</b><span>{w.roman}</span>{w.gloss && <small>{w.gloss}</small>}</div>
      ))}
    </div>
  );
}
