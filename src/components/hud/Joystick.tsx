import { useEffect, useRef, type PointerEvent } from "react";
import { stick } from "@/game/engine/sim";

const REACH = 52; // how far the knob travels, in CSS pixels
/** A floating joystick. It jumps to wherever your thumb lands, and follows if you slide too far. */
export function Joystick() {
  const zone = useRef<HTMLDivElement>(null), base = useRef<HTMLDivElement>(null), knob = useRef<HTMLDivElement>(null), touch = useRef<{ id: number; x: number; y: number } | null>(null);
  const rest = () => { touch.current = null; stick.x = stick.y = 0; if (base.current) { base.current.style.cssText = ""; base.current.dataset.on = "false"; } if (knob.current) knob.current.style.transform = ""; };
  useEffect(() => () => { stick.x = stick.y = 0; }, []);
  const place = () => { const box = zone.current!.getBoundingClientRect(), t = touch.current!; base.current!.style.cssText = `left:${t.x - box.left}px;top:${t.y - box.top}px;bottom:auto`; };
  const down = (e: PointerEvent) => { if (touch.current) return; e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur?.(); try { zone.current!.setPointerCapture(e.pointerId); } catch { /* fine */ } touch.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; base.current!.dataset.on = "true"; place(); };
  const move = (e: PointerEvent) => {
    const t = touch.current; if (!t || t.id !== e.pointerId) return; let dx = e.clientX - t.x, dy = e.clientY - t.y; const d = Math.hypot(dx, dy);
    if (d > REACH) { const over = d - REACH; if (over > 14) { t.x += (dx / d) * (over - 14); t.y += (dy / d) * (over - 14); place(); } dx = (dx / d) * REACH; dy = (dy / d) * REACH; }
    stick.x = dx / REACH; stick.y = dy / REACH; knob.current!.style.transform = `translate(${dx}px,${dy}px)`;
  };
  const up = (e: PointerEvent) => { if (touch.current?.id === e.pointerId) rest(); };
  return <div ref={zone} className="stickzone" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onContextMenu={(e) => e.preventDefault()} aria-hidden><div ref={base} className="stick" data-on="false"><div ref={knob} className="knob" /></div></div>;
}
