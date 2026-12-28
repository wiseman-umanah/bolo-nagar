import { useEffect, useRef } from "react";
import { portrait } from "@/game/art/portraits";
import { voiceLevel } from "@/lib/voice";
import { useTalk } from "@/store/talk";
/** A face that listens, laughs and moves its mouth with the voice. */
export function Portrait({ id, name }: { id: string; name: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let frame = 0, last = "";
    const tick = (now: number) => {
      const { mood, mooUntil } = useTalk.getState(), open = id === "cow" ? (now < mooUntil ? 1 : 0) : voiceLevel.speaking && voiceLevel.value > 0.03 ? (Math.floor(now / 110) % 2 ? 2 : 1) : 0, key = mood + open;
      if (key !== last) { last = key; ref.current?.getContext("2d")!.drawImage(portrait(id, mood, open), 0, 0); }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [id]);
  return <figure><canvas ref={ref} width={48} height={48} aria-hidden /><figcaption>{name}</figcaption></figure>;
}
