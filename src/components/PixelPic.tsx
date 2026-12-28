import { useEffect, useRef } from "react";
import type { Img } from "@/game/art/raster";
/** Shows one of our canvas pictures inside the page. */
export function PixelPic({ img, scale = 2, label }: { img: Img; scale?: number; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = ref.current!; c.width = img.width; c.height = img.height; c.getContext("2d")!.drawImage(img, 0, 0); }, [img]);
  return <canvas ref={ref} style={{ width: img.width * scale, height: img.height * scale }} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} />;
}
