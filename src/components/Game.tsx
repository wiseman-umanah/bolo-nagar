"use client";
import { useEffect, useRef } from "react";
import { dayItems } from "@/data/lessons";
import { has } from "@/lib/lingo";
import { fetchLines } from "@/store/talk";
import { startCity } from "@/game/engine";
import { connect } from "@/lib/voice";
import { useGame } from "@/store/game";
import { CutScene } from "./cinema/CutScene";
import { Fade } from "./cinema/Fade";
import { Arcade } from "./arcade/Arcade";
import { Controls } from "./dialogs/Controls";
import { DayEnd } from "./dialogs/DayEnd";
import { Earn } from "./dialogs/Earn";
import { Intro } from "./dialogs/Intro";
import { Jail } from "./jail/Jail";
import { LanguageDialog } from "./dialogs/Language";
import { Notebook } from "./dialogs/Notebook";
import { Shop } from "./dialogs/Shop";
import { TownMap } from "./dialogs/TownMap";
import { Hud } from "./hud/Hud";
import { TalkPanel } from "./talk/TalkPanel";

const DIALOGS = { intro: Intro, controls: Controls, map: TownMap, notebook: Notebook, shop: Shop, dayEnd: DayEnd, arcade: Arcade, jail: Jail, earn: Earn, language: LanguageDialog };

export function Game() {
  const canvas = useRef<HTMLCanvasElement>(null), playing = useGame((s) => s.playing), talking = useGame((s) => s.talking), movie = useGame((s) => s.cutscene !== null), dialog = useGame((s) => s.dialog), Dialog = dialog && DIALOGS[dialog];
  useEffect(() => { void connect().then((connected) => useGame.getState().set({ connected })); return startCity(canvas.current!); }, []);
  // each new day brings new lines, which Sarvam puts into the player's language
  const plan = useGame((s) => s.plan), hasSarvam = useGame((s) => s.connected);
  useEffect(() => { if (!playing || !hasSarvam) return; const { kid, set } = useGame.getState(), items = dayItems(plan, kid); if (!has(items)) void fetchLines(items, (lesson) => set({ lesson })).catch(() => {}).finally(() => set({ lesson: null })); }, [plan, playing, hasSarvam]);
  // clicking a button should not leave it holding the spacebar
  useEffect(() => { const release = (e: MouseEvent) => { if (e.detail > 0) (e.target as HTMLElement).closest("button")?.blur(); }; document.addEventListener("click", release); return () => document.removeEventListener("click", release); }, []);
  return (
    <>
      <canvas ref={canvas} className="city" aria-label="Nani's city. Walk with the arrow keys or by clicking." />
      {playing && !movie && <Hud />}
      {movie && <CutScene />}
      {talking && <TalkPanel />}
      {Dialog && <Dialog />}
      <Fade />
    </>
  );
}
