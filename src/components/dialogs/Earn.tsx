import { useGame, WORD_PAY } from "@/store/game";
import { Modal } from "./Modal";
/** Every way to make money, and where. */
export function Earn() {
  const { money, day, autoLent, set } = useGame(), close = () => set({ dialog: null });
  const ways: [string, string, string][] = [
    [`₹${WORD_PAY} a word`, "Learn new words", "Every new word you say clearly in a story pays you straight away."],
    ["₹40 to ₹90 a trip", "Drive the taxi", autoLent ? "Get in Salim's auto in the bazaar and press T. This is the best steady money." : "First take a ride with Salim in the bazaar. Then he'll lend you his auto."],
    ["₹100 a day", "Run Nani's errands", "She gives you shopping money each day. Whatever is left is yours."],
    ["Up to half off", "Haggle with Kamla Aunty", "The clearer you speak, the less you pay."],
    [day === 1 ? "₹80" : "₹40", "Act for Director Bunty", "Find him in film city, in the east."],
    ...(day === 1 ? [["₹60", "Find Harpal ji's buffalo", "Talk to him at the farms, in the south."] as [string, string, string]] : []),
    ["₹30 a room", "Learn a whole room", "Go inside Nani's house, the medicine shop, the temple or the cinema, and find out what everything is called."],
    ["₹1 a run", "Word cricket", "Finish Pinky's story in the park, then talk to her again."],
    ["₹8 a customer", "Work the chai stall", "Finish Raju's story in the bazaar, then talk to him again."],
    ["₹10 to ₹40 a board", "Matching pairs", "Finish Sharma Dada's story at the temple, then talk to him again."],
  ];
  return <Modal className="wide" onClose={close}><div className="top"><h2>How to earn money</h2><b>You have ₹{money}</b></div><ul className="ways">{ways.map(([pay, title, how]) => <li key={title}><b>{pay}</b><div><strong>{title}</strong><small>{how}</small></div></li>)}</ul><p className="soft">Keep ₹50 on you when you drive. If you can't pay a fine, you go to the lock-up.</p><button className="hot" onClick={close}>Back to the city</button></Modal>;
}
