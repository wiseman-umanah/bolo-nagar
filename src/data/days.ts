import { PEOPLE } from "./people";
import type { Beat, DayPlan } from "./types";

const I_AM = "हूँ|hoon|am", NANI = "नानी|Naani|Grandma";
const pick = <T,>(r: () => number, list: T[]): T => list[Math.floor(r() * list.length)];
const NUM = ["दो|do|two", "तीन|teen|three", "चार|chaar|four", "पाँच|paanch|five", "आधा|aadha|half"];
const VEG = ["आलू|aaloo|potatoes", "प्याज़|pyaaz|onions", "भिंडी|bhindi|okra", "गाजर|gaajar|carrots", "बैंगन|baingan|aubergines", "मटर|matar|peas"];
const PRICE: [string, string, string, number][] = [["पचास", "Pachaas", "Fifty", 50], ["साठ", "Saath", "Sixty", 60], ["अस्सी", "Assi", "Eighty", 80]];
const CHAI = ["अदरक|adrak|ginger", "इलायची|ilaaychi|cardamom", "मसाले|masaale|spice"];
const BODY = ["सिर|sir|head", "पेट|pet|stomach", "पैर|pair|foot", "दाँत|daant|tooth"];
const RIDES: [string, string][] = [["मंदिर|mandir|temple", "temple"], ["पार्क|paark|park", "park"], ["घर|ghar|home", "home"], ["स्टेशन|station|station", "station"], ["सिनेमा|cinema|cinema", "cinema"], ["झील|jheel|lake", "lake"], ["मेले|mele|fair", "fair"]];
const CITY = ["दिल्ली|Dilli|Delhi", "मुंबई|Mumbai|Mumbai", "जयपुर|Jaipur|Jaipur", "आगरा|Aagra|Agra", "कोलकाता|Kolkata|Kolkata", "चेन्नई|Chennai|Chennai"];
const SNACK = ["समोसे|samose|samosas", "लड्डू|laddoo|laddoos", "गुलाब-जामुन|gulaab-jaamun|gulab jamuns", "पेड़े|pede|pedas"];
const HEAT = ["गर्मी|garmi|heat", "ठंड|thand|cold"];
const PLAY = ["क्रिकेट|cricket|cricket", "लूडो|Ludo|Ludo", "कैरम|carrom|carrom"];
const FELT = ["अच्छा|achchha|good", "मज़ेदार|mazedaar|fun", "लंबा|lamba|long"];
export const VOCAB = [...NUM, ...VEG, ...CHAI, ...BODY, ...RIDES.map((p) => p[0]), ...CITY, ...SNACK, ...HEAT, ...FELT];
/** Original film lines for Bunty's sets. */
const ROLES: Pick<Beat, "words" | "english">[] = [
  { words: ["सच|sach|truth", "बोलो|bolo|speak", "डरो|daro|fear", "मत|mat|don't"], english: "Tell the truth. Don't be afraid." },
  { words: ["रुक|ruk|stop", "जाओ|jaao|go", "यह|yeh|this", "मेरा|mera|my", "शहर|shehar|city", "है|hai|is"], english: "Stop! This is MY city." },
  { words: ["चलो|chalo|come on", "अब|ab|now", "घर|ghar|home", "चलते|chalte|go", "हैं|hain|are"], english: "Come on. Let's go home now." },
  { words: ["मुझे|mujhe|to me", "सब|sab|everything", "याद|yaad|memory", "है|hai|is"], english: "I remember EVERYTHING." },
];
const part = (word: string, i: number) => word.split("|")[i];

/** Builds a new day of errands. The same day number always gives the same day. */
export function newDay(day: number): DayPlan {
  let seed = (day * 7919) % 2147483647; for (let i = 0; i < 5; i++) seed = (seed * 16807) % 2147483647;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const veg = pick(r, VEG), num = pick(r, NUM), price = pick(r, PRICE), start = "nani.morning";
  const cost = (share: number) => Math.round((price[3] * share) / 5) * 5;
  const beats: Record<string, Beat[]> = {
    nani: [{ id: "morning",
      say: [`आज ${part(veg, 0)} की सब्ज़ी बनाऊँगी। ${part(num, 0)} किलो ${part(veg, 0)} ला दो!`, `Aaj ${part(veg, 1)} ki sabzi banaoongi. ${part(num, 1)} kilo ${part(veg, 1)} laa do!`, `Today I'll cook ${part(veg, 2)}. Bring me ${part(num, 2)}${part(num, 2) === "half" ? " a" : ""} kilo${part(num, 2) === "half" ? "" : "s"}!`],
      ...pick(r, [
        { words: ["ठीक|theek|all right", "है|hai|is", NANI, "अभी|abhi|right now", { m: "जाता|jaata|go", f: "जाती|jaati|go" }, I_AM], english: "All right Nani, I'm going right now." },
        { words: ["और|aur|more", "कुछ|kuchh|anything", "चाहिए|chaahiye|needed", NANI], english: "Do you need anything else, Nani?" },
        { words: ["ज़रूर|zaroor|of course", NANI, "और|aur|more", "क्या|kya|what", "लाऊँ|laaoon|should I bring"], english: "Of course Nani. What else should I bring?" },
      ]), win: { money: 100, note: "Nani gave you ₹100 for today" } }],
    kamla: [
      { id: "buy", after: start, say: pick(r, [["आओ बेटा! आज क्या दूँ?", "Aao beta! Aaj kya doon?", "Come, dear! What can I give you today?"], ["सब कुछ ताज़ा है! बोलो, क्या चाहिए?", "Sab kuchh taaza hai! Bolo, kya chaahiye?", "Everything is fresh! Tell me, what do you need?"]]),
        words: ["मुझे|mujhe|to me", num, "किलो|kilo|kilo", veg, "दीजिए|deejiye|please give"], english: `Please give me ${part(num, 2)}${part(num, 2) === "half" ? " a" : ""} kilo${part(num, 2) === "half" ? "" : "s"} of ${part(veg, 2)}.` },
      { id: "haggle", after: start, haggle: { full: price[3], good: cost(0.7), great: cost(0.5) }, skip: `Pay ₹${price[3]}`,
        say: [`${price[0]} रुपये हुए!`, `${price[1]} rupaye hue!`, `That comes to ${price[2].toLowerCase()} rupees!`],
        ...pick(r, [
          { words: ["थोड़ा|thoda|a little", "कम|kam|less", "कीजिए|keejiye|please do", "आंटी|aunty|aunty"], english: "Lower it a little, Aunty." },
          { words: ["इतना|itna|so", "महंगा|mehnga|expensive", "क्यों|kyon|why", "है|hai|is"], english: "Why is it so expensive?" },
          { words: ["कल|kal|yesterday", "तो|to|but", "सस्ता|sasta|cheap", "था|tha|was"], english: "But it was cheap yesterday!" },
        ]), win: { item: "bag", note: "You got the vegetables" } }],
    
  };
  const chai = pick(r, CHAI), body = pick(r, BODY), place = pick(r, RIDES), game = pick(r, PLAY), felt = pick(r, FELT), n = Math.floor(r() * 2);
  const city = pick(r, CITY), snack = pick(r, SNACK), heat = pick(r, HEAT), num2 = pick(r, NUM.slice(0, 4)), role = pick(r, ROLES), calm = pick(r, ["शांत|shaant|calm", "सुंदर|sundar|beautiful"]);
  const more: Record<string, [string, Beat]> = {
    meena: ["Buy a ticket at the station", { id: "ticket", say: ["नमस्ते! आज कहाँ का टिकट?", "Namaste! Aaj kahaan ka ticket?", "Hello! A ticket to where today?"], words: ["मुझे|mujhe|to me", city, "का|ka|'s", "टिकट|ticket|ticket", "दीजिए|deejiye|please give"], english: `Please give me a ticket to ${part(city, 2)}.`, win: { note: `One ticket to ${part(city, 2)}, for someday` } }],
    gupta: ["Buy snacks from Gupta ji", { id: "snack", say: ["आइए! आज क्या खिलाऊँ?", "Aaiye! Aaj kya khilaoon?", "Welcome! What shall I feed you today?"], words: ["मुझे|mujhe|to me", num2, snack, "दीजिए|deejiye|please give"], english: `Please give me ${part(num2, 2)} ${part(snack, 2)}.`, win: { cost: 20, fast: true, note: "Sugar rush! You run faster today" } }],
    harpal: ["Visit Harpal ji's farm", { id: "weather", say: ["राम राम! शहर में मौसम कैसा है?", "Raam Raam! Shehar mein mausam kaisa hai?", "Greetings! How is the weather in town?"], words: ["आज|aaj|today", "बहुत|bahut|very", heat, "है|hai|is"], english: part(heat, 2) === "heat" ? "It's very hot today." : "It's very cold today.", win: { note: "Harpal ji enjoyed the visit" } }],
    bunty: ["Act in Bunty's new film", { id: "scene", say: ["नई फ़िल्म! नया सीन! बोलो!", "Nayi film! Naya scene! Bolo!", "New film! New scene! Say it!"], ...role, win: { money: 40, note: "Bunty paid you ₹40" } }],
    kishan: ["Take the boat to the fort", { id: "river", say: ["आओ! आज नदी कैसी लग रही है?", "Aao! Aaj nadi kaisi lag rahi hai?", "Come! How does the river look today?"], words: ["आज|aaj|today", "नदी|nadi|river", "बहुत|bahut|very", calm, "है|hai|is"], english: `The river is very ${part(calm, 2)} today.`, win: { cost: 10, ride: { place: "fort", by: "boat" }, note: "Kishan is rowing you across" } }],
    yadav: ["Report to Inspector Yadav", { id: "report", say: ["आज गाड़ी कैसे चलाई?", "Aaj gaadi kaise chalaayi?", "How did you drive today?"], words: ["आज|aaj|today", "मैंने|maine|I", "धीरे|dheere|slowly", "चलाई|chalaayi|drove", "साहब|saahab|sir"], english: "I drove slowly today, sir.", win: { note: "The Inspector almost smiled" } }],
    raju: ["Have a chai with Raju", { id: "chai", say: ["आओ आओ! आज कौन सी चाय?", "Aao aao! Aaj kaun si chaay?", "Come, come! Which chai today?"], words: [["एक|ek|one", "दो|do|two"][n], chai, "वाली|vaali|kind", "चाय|chaay|tea", "दीजिए|deejiye|please give"], english: `${["One", "Two"][n]} ${part(chai, 2)} chai${n ? "s" : ""}, please.`, win: { item: "chai", cost: 10 * (n + 1), fast: true, note: "Chai power! You walk faster today" } }],
    verma: ["Get medicine from Verma ji", { id: "pain", say: ["नमस्ते! आज क्या तकलीफ़ है?", "Namaste! Aaj kya takleef hai?", "Hello! What's the trouble today?"], words: [NANI, "के|ke|'s", body, "में|mein|in", "दर्द|dard|pain", "है|hai|is"], english: `Nani's ${part(body, 2)} hurts.`, win: { item: "medicine", cost: 20, note: "You got the medicine for ₹20" } }],
    salim: ["Take Salim's auto", { id: "ride", say: ["बैठो बैठो! आज कहाँ चलें?", "Baitho baitho! Aaj kahaan chalen?", "Sit, sit! Where shall we go today?"], words: ["मुझे|mujhe|to me", place[0], "जाना|jaana|to go", "है|hai|is"], english: part(place[0], 2) === "home" ? "I want to go home." : `I want to go to the ${part(place[0], 2)}.`, win: { cost: 10, ride: { place: place[1] }, note: `Next stop: the ${part(place[0], 2)}` } }],
    pinky: ["Ask Pinky to play", { id: "play", say: ["आज क्या खेलें?", "Aaj kya khelen?", "What shall we play today?"], words: ["चलो|chalo|come on", game, "खेलते|khelte|play", "हैं|hain|are"], english: `Come on, let's play ${part(game, 2)}.`, win: { note: "Pinky is happy" } }],
    dada: ["Tell Sharma Dada about your day", { id: "day", say: ["आज का दिन कैसा था?", "Aaj ka din kaisa tha?", "How was your day?"], words: ["आज|aaj|today", "का|ka|'s", "दिन|din|day", "बहुत|bahut|very", felt, "था|tha|was"], english: `Today was a very ${part(felt, 2)} day.`, win: { note: "Dada enjoyed the company" } }],
  };
  const order = Object.keys(more).map((k): [number, string] => [r(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const chosen = order.slice(0, 2), extra = order.slice(2, 6);
  for (const k of [...chosen, ...extra]) beats[k] = [{ ...more[k][1], ...(chosen.includes(k) ? { after: start } : {}) }];
  const keyOf = (k: string) => `${k}.${beats[k][0].id}`, errands = ["kamla.haggle", ...chosen.map(keyOf)];
  beats.nani.push({ id: "dinner", after: errands,
    ...pick(r, [
      { say: ["खाना कैसा बना है?", "Khaana kaisa bana hai?", "How did the food turn out?"], words: ["आज|aaj|today", "का|ka|'s", "खाना|khaana|food", "सबसे|sabse|most", "अच्छा|achchha|good", "है|hai|is"], english: "Today's food is the best." },
      { say: ["और लो, और लो!", "Aur lo, aur lo!", "Have more, have more!"], words: ["पेट|pet|stomach", "भर|bhar|full", "गया|gaya|became", NANI], english: "I'm full, Nani." },
      { say: ["रोटी चाहिए?", "Roti chaahiye?", "Do you want roti?"], words: ["हाँ|haan|yes", NANI, "थोड़ी|thodi|a little", "और|aur|more", "दीजिए|deejiye|please give"], english: "Yes Nani, a little more please." },
    ]), win: { finish: true } });
  const cowBack = day % 2 === 0;
  if (cowBack) beats.cow = [{ id: "again", say: ["मूँऊऊऊ!", "Moooooo!", "(She is back on the bridge. She likes it there.)"], words: ["गौरी|Gauri|Gauri", "जी|ji|ma'am", "रास्ता|raasta|way", "दीजिए|deejiye|please give"], english: "Miss Gauri, please let me through.", win: { cowMoves: true, note: "The bridge is clear" } }];
  return {
    beats, cowBack,
    tasks: [{ text: "Say good morning to Nani", key: "nani.morning", npc: "nani" }, { text: `Buy ${part(veg, 2)} from Kamla Aunty`, key: "kamla.haggle", npc: "kamla", after: start },
      ...chosen.map((k) => ({ text: more[k][0], key: keyOf(k), npc: k, after: start })), { text: "Go home for dinner", key: "nani.dinner", npc: "nani", after: errands }],
    sides: [...extra.map((k) => ({ text: more[k][0], npc: k })), ...(cowBack ? [{ text: "Get past the cow, again", npc: "cow" }] : [])],
  };
}
export const firstDay = (): DayPlan => ({
  beats: Object.fromEntries(Object.entries(PEOPLE).map(([k, n]) => [k, n.beats])), cowBack: true,
  tasks: [{ text: "Say hello to Nani", key: "nani.errand", npc: "nani" }, { text: "Buy tomatoes from Kamla Aunty", key: "kamla.haggle", npc: "kamla", after: "nani.errand" },
    { text: "Get medicine from Verma ji", key: "verma.pay", npc: "verma", after: "nani.errand" }, { text: "Take it all home to Nani", key: "nani.goodbye", npc: "nani", after: ["kamla.haggle", "verma.pay"] }],
  sides: Object.entries(PEOPLE).filter(([, n]) => n.side).map(([k, n]) => ({ text: n.side!, npc: k })),
});
