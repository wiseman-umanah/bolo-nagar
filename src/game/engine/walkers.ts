import { useGame } from "@/store/game";
import { ground, solid, T } from "../world/map";
import { type Pedestrian, company, crowd, dog, isSolid, moveCow, player, trail } from "./sim";

const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const;
const WAYS = Object.keys(STEP) as (keyof typeof STEP)[];
const allowed = (x: number, y: number) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); return solid[ty]?.[tx] === 0 && !["road", "field", "rail"].includes(ground[ty][tx]); };

function stroll(p: Pedestrian, dt: number) {
  if (p.jump > 0) { p.jump -= dt; const nx = p.x + p.jumpX * dt, ny = p.y + p.jumpY * dt; if (!isSolid(nx, ny)) { p.x = nx; p.y = ny; } p.moving = true; p.t += dt * 2; return; }
  if (p === company.person || p.passenger || (p.bubble && p.bubble.until > performance.now())) { p.moving = false; return; }
  if ((p.wait -= dt) > 0) { p.moving = false; return; }
  const [dx, dy] = STEP[p.dir], s = 34 * dt, ahead = allowed(p.x + dx * 9, p.y + dy * 9);
  if (!ahead || Math.random() < dt * 0.12) {
    const choices = WAYS.filter((d) => allowed(p.x + STEP[d][0] * 14, p.y + STEP[d][1] * 14));
    if (choices.length) p.dir = choices[Math.floor(Math.random() * choices.length)]; if (Math.random() < 0.3) p.wait = 1 + Math.random() * 3; p.moving = false; return;
  }
  p.x += dx * s; p.y += dy * s; p.t += dt; p.moving = true;
}

function moveDog(dt: number) {
  const friend = useGame.getState().dog; let goal = dog.goal;
  if (friend) goal = trail.length > 20 ? trail[0] : null;
  else if (!goal && (dog.wait -= dt) < 0) goal = dog.goal = [(56 + Math.floor(Math.random() * 4)) * T + 8, (45 + Math.floor(Math.random() * 3)) * T + 10];
  dog.moving = false; if (!goal) return;
  const d = Math.hypot(goal[0] - dog.x, goal[1] - dog.y), s = (friend ? Math.max(70, d * 3) : 30) * dt;
  if (d > 3) { dog.moving = true; dog.t += dt; if (Math.abs(goal[0] - dog.x) > 1) dog.left = goal[0] < dog.x; dog.x += ((goal[0] - dog.x) / d) * Math.min(s, d); dog.y += ((goal[1] - dog.y) / d) * Math.min(s, d); }
  else if (!friend) { dog.goal = null; dog.wait = 1 + Math.random() * 3; }
}
export function follow() { trail.push([player.x, player.y]); if (trail.length > 40) trail.shift(); }
export function updateWalkers(dt: number) { for (const p of crowd) stroll(p, dt); moveCow(dt); moveDog(dt); }
