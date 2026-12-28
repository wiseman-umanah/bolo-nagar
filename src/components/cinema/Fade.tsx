import { useGame } from "@/store/game";
/** A black curtain for sleeping and going through doors. */
export const Fade = () => { const on = useGame((s) => s.fade); return <div className="curtain" data-on={on} aria-hidden />; };
