import { useState } from "react";
import { LANGUAGE } from "@/lib/lingo";
import { goFullScreen, useTouch } from "@/lib/touch";
import { icon } from "@/game/art/icons";
import { actions } from "@/game/engine";
import { phaseName, phaseOf, sleep, useGame } from "@/store/game";
import { PixelPic } from "../PixelPic";
import { SkyDial } from "./SkyDial";

export function StatusBar() {
  const { money, items, words, minutes, finished, taxi, vehicle } = useGame(), touch = useTouch(), [menu, setMenu] = useState(false), phase = phaseOf(minutes), h = Math.floor(minutes / 60), { hi, roman } = phaseName(phase);
  const clock = `${h % 12 || 12}:${String(Math.floor((minutes % 60) / 10) * 10).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`, canSleep = (finished || phase === "night") && !taxi && !vehicle;
  return (
    <div className="status">
      <div className="row">
        <span className="chip clock"><SkyDial minutes={minutes} /><span><b>{clock}</b><small><span lang={LANGUAGE.id}>{hi}</span> · {roman} · {phase}</small></span></span>
        <button className="chip money" onClick={() => actions.toggle("earn")} aria-label={`${money} rupees. See how to earn more`}><PixelPic img={icon.rupee} /><b>{money}</b><small>How to earn</small></button>
        {items.some((i) => icon[i]) && <span className="chip bag">{items.filter((i) => icon[i]).map((i) => <PixelPic key={i} img={icon[i]} label={i} />)}</span>}
      </div>
      {touch && <div className="row"><button className="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? "Close" : "Menu"}</button>{canSleep && <button className="hot" onClick={sleep}>Sleep</button>}</div>}
      {(!touch || menu) && <nav className="row" aria-label="Menu" onClick={() => setMenu(false)}>
        <button onClick={() => actions.toggle("map")}>Map <kbd>M</kbd></button>
        <button onClick={() => actions.toggle("notebook")}>Notebook {Object.keys(words).length} <kbd>N</kbd></button>
        <button onClick={() => actions.toggle("shop")}>Shop <kbd>B</kbd></button>
        <button onClick={() => actions.toggle("language")}><span lang={LANGUAGE.id}>{LANGUAGE.native}</span> <kbd>L</kbd></button>
        <button onClick={() => actions.toggle("controls")}>Controls <kbd>C</kbd></button>
        {touch && <button onClick={() => void goFullScreen()}>Full screen</button>}
        {canSleep && !touch && <button className="hot" onClick={sleep}>Go to sleep</button>}
      </nav>}
    </div>
  );
}
