import { useSyncExternalStore } from "react";
const query = () => matchMedia("(hover: none) and (pointer: coarse)");
/** True on phones and tablets, where there are no arrow keys. */
export const isTouch = () => typeof window !== "undefined" && query().matches;
export const useTouch = () => useSyncExternalStore((change) => { const q = query(); q.addEventListener("change", change); return () => q.removeEventListener("change", change); }, isTouch, () => false);
/** Fills the screen and turns it sideways where the phone allows it. iPhones don't, so there the player turns the phone. */
export async function goFullScreen() {
  try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: "hide" }); await (screen.orientation as ScreenOrientation & { lock?: (way: string) => Promise<void> }).lock?.("landscape"); } catch { /* not supported here */ }
}
