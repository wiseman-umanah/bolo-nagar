import { useEffect, useRef } from "react";
import { sheet } from "@/game/art/people";
import { INK } from "@/game/art/raster";
import { player } from "@/game/engine/sim";
import { darkness } from "@/game/engine/sky";
import { useGame } from "@/store/game";
/** The lock-up: you behind the bars, Inspector Yadav at his desk. */
export function Cell({ happy }: { happy: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), minutes = useGame((s) => s.minutes);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!, r = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, night = darkness(minutes) > 0.5; g.imageSmoothingEnabled = false;
    r(0, 0, 240, 84, "#c9b48f"); for (let y = 6; y < 62; y += 8) for (let x = (y / 2) % 8 ? 0 : 10; x < 240; x += 22) r(x, y, 10, 1, "#b39d77"); r(0, 62, 240, 22, "#8d7c6c"); r(0, 62, 240, 2, "#6f6054");
    r(18, 10, 28, 18, INK); r(20, 12, 24, 14, night ? "#2b2f66" : "#8ecae6"); if (night) { r(36, 14, 4, 4, "#fff8ea"); r(24, 17, 1, 1, "#fff"); r(29, 22, 1, 1, "#fff"); } else r(35, 14, 5, 5, "#ffd35c"); for (const x of [25, 31, 37]) r(x, 12, 1, 14, INK);
    r(8, 56, 40, 4, "#7a4a2f"); r(10, 60, 3, 9, "#5f3823"); r(43, 60, 3, 9, "#5f3823"); g.drawImage(player.sheet.down[0], 62, happy ? 44 : 46); for (let x = 2; x < 112; x += 11) { r(x, 0, 3, 76, "#46507a"); r(x, 0, 1, 76, "#7b86b5"); } r(0, 8, 114, 3, "#46507a"); r(0, 72, 114, 4, "#46507a"); r(100, 38, 9, 9, "#ffc629"); r(103, 41, 3, 4, INK);
    g.drawImage(sheet("yadav").left[0], 168, 32); r(142, 50, 62, 6, "#a56d3d"); r(142, 56, 62, 20, "#7a4a2f"); r(148, 46, 12, 4, "#fff8ea"); r(188, 42, 6, 8, "#c97b3c"); r(188, 42, 6, 2, "#f3dcbf"); r(210, 12, 20, 20, INK); r(212, 14, 16, 16, "#fff8ea"); const h = minutes / 60, hand = (a: number, l: number) => { for (let i = 0; i < l; i++) r(Math.round(219.5 + Math.sin(a) * i), Math.round(21.5 - Math.cos(a) * i), 1, 1, INK); }; hand((h / 12) * 6.283, 5); hand((h % 1) * 6.283, 7);
  }, [minutes, happy]);
  return <canvas ref={ref} width={240} height={84} className="stage" role="img" aria-label="You are behind bars. Inspector Yadav is at his desk." />;
}
