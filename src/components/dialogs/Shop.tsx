import { SHOP, type ShopItem } from "@/data/shop";
import * as Art from "@/game/art/scenery";
import { emit } from "@/game/signals";
import { say, sounds } from "@/lib/voice";
import { LANGUAGE, named } from "@/lib/lingo";
import { useGame } from "@/store/game";
import { PixelPic } from "../PixelPic";
import { Modal } from "./Modal";
export function Shop() {
  const { money, owned, set, save } = useGame(), close = () => set({ dialog: null });
  const buy = (item: ShopItem) => { set({ money: money - item.cost, owned: [...owned, item.id] }); emit("built", { id: item.id }); sounds.win(); void say(item.hi, "kamla").catch(() => {}); save(); };
  return (
    <Modal onClose={close}><div className="top"><h2>Make the city yours</h2><b>₹{money}</b></div><p className="soft">Earn rupees by haggling, driving the taxi, acting in films and playing games.</p>
      <ul className="shop">{SHOP.map((i) => ({ ...i, ...named(i.hi, i.roman, i.name) })).map((i) => { const mine = owned.includes(i.id), pic = Art[i.id]; return <li key={i.id}><PixelPic img={pic} scale={pic.width > 40 ? 1.5 : 2} /><div><b><span lang={LANGUAGE.id}>{i.hi}</span> · {i.roman}</b><small>{i.name}</small></div><button disabled={mine || money < i.cost} onClick={() => buy(i)}>{mine ? "Yours" : `₹${i.cost}`}</button></li>; })}</ul>
      <button onClick={close}>Close</button>
    </Modal>
  );
}
