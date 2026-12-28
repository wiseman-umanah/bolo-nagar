import { useEffect, useRef } from "react";
/** Counts from 0 to 1 over `ms`. Restarts when `key` changes; stops when key is null. */
export function useCountdown(key: number | null, ms: number, onFrame: (share: number) => void, onEnd: () => void, paused: () => boolean = () => false) {
  const calls = useRef({ onFrame, onEnd, paused }); useEffect(() => { calls.current = { onFrame, onEnd, paused }; });
  useEffect(() => {
    if (key === null) return; let used = 0, last = performance.now(), frame = 0;
    const tick = (now: number) => { if (!calls.current.paused()) used += Math.min(100, now - last); last = now; calls.current.onFrame(Math.min(1, used / ms)); if (used >= ms) return calls.current.onEnd(); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [key, ms]);
}
