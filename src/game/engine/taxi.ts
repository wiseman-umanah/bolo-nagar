import { PLACES, type Place } from "@/data/places";
import { fareLine } from "@/data/lessons";
import { FARES, THANKS } from "@/data/street";
import { isHindi, line as inTown, named } from "@/lib/lingo";
import { say, sounds } from "@/lib/voice";
import { useGame } from "@/store/game";
import { T } from "../world/map";
import { crowd, fare, newPedestrian, player } from "./sim";

const VOICES = ["kamla", "verma", "raju", "meena", "gupta", "harpal"];
const spot = (p: Place) => ({ x: p.x * T + 8, y: p.y * T + 12 });
const far = (from: { x: number; y: number }, tiles: number) => PLACES.filter((p) => Math.hypot(p.x * T - from.x, p.y * T - from.y) > tiles * T);
const pick = <X,>(list: X[]) => list[Math.floor(Math.random() * list.length)];
let voice = "kamla", clock = 0, goal: Place | null = null;

export function startTaxi() {
  const g = useGame.getState(); if (g.vehicle !== "auto" || g.taxi) return;
  g.set({ taxi: { phase: "waiting", hi: "", roman: "", place: "", shown: false, seconds: 0, fare: 0, trips: 0 } }); nextPassenger(0); g.notify("Follow the arrow to your first passenger");
}
function nextPassenger(trips: number) {
  const near = far(player, 9).sort((a, b) => Math.hypot(a.x * T - player.x, a.y * T - player.y) - Math.hypot(b.x * T - player.x, b.y * T - player.y)).slice(0, 4), from = pick(near);
  const p = newPedestrian([from.x + 1, from.y]); p.passenger = true; Object.assign(p, spot(from)); crowd.push(p); fare.person = p; fare.goal = spot(from); goal = null; voice = pick(VOICES);
  useGame.getState().set({ taxi: { phase: "waiting", hi: "", roman: "", place: "", shown: false, seconds: 0, fare: 0, trips } });
}
export function stopTaxi() { if (fare.person) { fare.person.passenger = false; if (!crowd.includes(fare.person)) crowd.push(Object.assign(fare.person, { x: player.x + 14, y: player.y })); } fare.person = fare.goal = null; goal = null; useGame.getState().set({ taxi: null }); }
/** Says the destination again. */
export const repeatFare = (slow = true) => { const t = useGame.getState().taxi; if (t?.hi) void say(t.hi, voice, slow).catch(() => {}); };
export const showFareWords = () => { const g = useGame.getState(); if (g.taxi) g.set({ taxi: { ...g.taxi, shown: true, fare: Math.round(g.taxi.fare / 2) } }); };

export function updateTaxi(dt: number) {
  const g = useGame.getState(), t = g.taxi; if (!t) return;
  const slow = Math.hypot(player.vx, player.vy) < 45;
  if (t.phase === "waiting" && fare.person && Math.hypot(fare.person.x - player.x, fare.person.y - player.y) < 40 && slow) {
    goal = pick(far(player, 20)); const other = isHindi ? null : inTown(fareLine(goal)), line = pick(FARES), dist = Math.hypot(goal.x * T - player.x, goal.y * T - player.y) / T;
    crowd.splice(crowd.indexOf(fare.person), 1); fare.goal = null; sounds.blip();
    const hi = other?.[0] ?? line[0].replace("{hi}", goal.to?.[0] ?? goal.hi), roman = other?.[1] ?? line[1].replace("{ro}", goal.to?.[1] ?? goal.roman), seconds = Math.round(28 + dist * 0.85);
    g.set({ taxi: { ...t, phase: "driving", hi, roman, place: goal.id, shown: false, seconds, fare: Math.round((20 + dist * 0.7) / 5) * 5 } }); clock = 0;
    void say(hi, voice).then((spoken) => { const now = useGame.getState(); if (!spoken && now.taxi) now.set({ taxi: { ...now.taxi, shown: true } }); }).catch(() => { const now = useGame.getState(); if (now.taxi) now.set({ taxi: { ...now.taxi, shown: true } }); });
  } else if (t.phase === "driving" && goal) {
    if (Math.hypot(goal.x * T + 8 - player.x, goal.y * T + 8 - player.y) < 82 && slow) {
      const thanks = inTown(pick(THANKS)), out = fare.person!; Object.assign(out, { x: player.x + 16, y: player.y + 4, passenger: false, wait: 3, bubble: { text: thanks[0], sub: thanks[2], until: performance.now() + 3200 } }); crowd.push(out); if (crowd.length > 44) crowd.shift();
      sounds.coin(); const town = named(goal.hi, goal.roman, goal.name.toLowerCase()); g.learn(town); g.set({ money: g.money + t.fare, best: { ...g.best, taxi: Math.max(g.best.taxi ?? 0, t.trips + 1) } }); g.notify(`${town.hi} · ${goal.name}! You earned ₹${t.fare}`); g.save(); nextPassenger(t.trips + 1); return;
    }
    if ((clock += dt) >= 1) { clock -= 1; const seconds = t.seconds - 1; if (seconds > 0) g.set({ taxi: { ...t, seconds } }); else { const g2 = goal; g.notify(`Too slow! They wanted ${named(g2.hi, g2.roman, "").hi}, the ${g2.name.toLowerCase()}`); Object.assign(fare.person!, { x: player.x + 16, y: player.y + 4, passenger: false }); crowd.push(fare.person!); nextPassenger(t.trips); } }
  }
}
