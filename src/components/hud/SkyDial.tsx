import { useEffect, useRef } from "react";
/** The sun or moon crossing a tiny sky. */
export function SkyDial({ minutes }: { minutes: number }) {
  const ref = useRef<HTMLCanvasElement>(null), slot = Math.floor(minutes / 10);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!, h = slot / 6, day = h >= 6 && h < 18.5, p = day ? (h - 6) / 12.5 : ((h - 18.5 + 24) % 24) / 11.5, sky = h < 5 || h >= 20 ? "#2b2f66" : h < 7 ? "#f0a58a" : h < 17 ? "#8ecae6" : "#f28a5a", box = (x: number, y: number, w: number, hh: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, hh); };
    box(0, 0, 26, 16, sky); if (!day) for (const [x, y] of [[3, 3], [9, 6], [17, 2], [22, 7], [13, 10]]) box(x, y, 1, 1, "#fff");
    const x = Math.round(1 + p * 18), y = Math.round(9 - Math.sin(p * Math.PI) * 7); box(x + 1, y, 4, 6, day ? "#ffd35c" : "#fff8ea"); box(x, y + 1, 6, 4, day ? "#ffd35c" : "#fff8ea"); if (!day) box(x + 3, y, 3, 4, sky);
    box(0, 13, 26, 3, h < 5 || h >= 20 ? "#3a5a48" : "#5fae58"); box(4, 11, 4, 3, "#c8553d"); box(18, 10, 3, 4, "#fff4dc");
  }, [slot]);
  return <canvas ref={ref} width={26} height={16} className="dial" aria-hidden />;
}
