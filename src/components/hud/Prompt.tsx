import { useEffect, useRef } from "react";
import { view } from "@/game/engine/sim";
/** The yellow label above whatever E would act on. The engine moves it directly, 60 times a second. */
export function Prompt() {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => { view.promptEl = ref.current; return () => { view.promptEl = null; }; }, []);
  return <button ref={ref} hidden className="prompt" onClick={() => view.near?.act()}><kbd>E</kbd><span /></button>;
}
