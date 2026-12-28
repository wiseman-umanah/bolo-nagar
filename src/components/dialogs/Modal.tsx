import { isTouch } from "@/lib/touch";
import { useEffect, useRef, type ReactNode } from "react";
/** A real browser dialog, so focus and Esc behave properly. */
export function Modal({ children, className = "", onClose, locked = false }: { children: ReactNode; className?: string; onClose?: () => void; locked?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); if (isTouch() || document.activeElement?.tagName === "BUTTON") d.focus(); /* on a phone, focusing a box would open the keyboard */ d.scrollTop = 0; return () => d.close(); }, []);
  return <dialog ref={ref} tabIndex={-1} className={`panel ${className}`} onCancel={(e) => { e.preventDefault(); if (!locked) onClose?.(); }} onClick={(e) => { if (e.target === ref.current && !locked) onClose?.(); }}><div className="inside">{children}</div></dialog>;
}
