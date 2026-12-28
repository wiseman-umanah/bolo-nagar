import { cow, distance, npcs, player } from "@/game/engine/sim";
import { useState } from "react";
import { useTouch } from "@/lib/touch";
import { currentTask, finishedWith, isDone, unlocked, useGame } from "@/store/game";

/** Today's errands, plus the four nearest side stories. */
export function QuestPanel() {
  const lost = useGame((s) => s.day === 1 && !s.seen.includes("home")), title = (t: { text: string; key: string }) => (lost && t.key === "nani.errand" && !isDone("nani.hello") ? "Find Nani's house: pink, with a green door" : t.text), plan = useGame((s) => s.plan), day = useGame((s) => s.day); useGame((s) => s.done); useGame((s) => s.area);
  const tasks = plan.tasks.filter((t) => unlocked(t.after)), undone = plan.sides.filter((s) => !finishedWith(s.npc)), far = (id: string) => { return distance(id === "cow" ? cow : npcs.find((x) => x.id === id) ?? player, player); };
  const near = [...undone].sort((a, b) => far(a.npc) - far(b.npc)).slice(0, 4), rest = undone.length - near.length;
  const touch = useTouch(), [open, setOpen] = useState(false);
  if (touch && !open) return <button className="quests brief" onClick={() => setOpen(true)} aria-label="Show everything to do"><b>Day {day}</b> {currentTask() ? title(currentTask()!) : "All done! Explore, or go to sleep"}</button>;
  return (
    <section className="panel quests" aria-label="To do">
      <h2>Day {day}{touch && <button className="plain" onClick={() => setOpen(false)}>Hide</button>}</h2>
      <ul>{tasks.map((t) => <li key={t.key} className={isDone(t.key) ? "done" : ""}>{title(t)}</li>)}</ul>
      {near.length > 0 && <><h2>Around town</h2><ul className="sides">{near.map((s) => <li key={s.npc}>{s.text}</li>)}</ul>{rest > 0 && <p>{rest} more on the map</p>}</>}
    </section>
  );
}
