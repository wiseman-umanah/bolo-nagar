import { PEOPLE } from "./people";
import type { Beat, Person } from "./types";

/* People you meet in the street. They stay and talk until you walk away. */
const passerBy: Person = { name: "A passer-by", x: 0, y: 0, hello: ["और बताओ, क्या हाल है?", "Aur bataao, kya haal hai?", "So tell me, how are things?"], tryLine: ["सब ठीक है, आप कैसे हैं?", "sab theek hai, aap kaise hain?", "All well, how are you?"], beats: [] };
const STRANGERS: Record<string, Person> = { stranger_m: passerBy, stranger_f: { ...passerBy, tryLine: ["सब ठीक है, आप कैसी हैं?", "sab theek hai, aap kaisi hain?", "All well, how are you?"] } };
export const isStranger = (id: string) => id in STRANGERS;
export const personOf = (id: string): Person => PEOPLE[id] ?? STRANGERS[id];

export const STREET_TALK: Beat[] = [
  { id: "hello", say: ["नमस्ते जी!", "Namaste ji!", "Hello!"], words: ["नमस्ते|namaste|hello", "आप|aap|you", "ठीक|theek|well", "हैं|hain|are"], english: "Hello, are you well?" },
  { id: "weather", say: ["आज मौसम अच्छा है, है न?", "Aaj mausam achchha hai, hai na?", "Nice weather today, isn't it?"], words: ["हाँ|haan|yes", "बहुत|bahut|very", "अच्छा|achchha|good", "है|hai|is"], english: "Yes, it's very good." },
  { id: "chai", say: ["चाय पी ली?", "Chaay pee li?", "Had your chai?"], words: ["नहीं|nahin|no", "अभी|abhi|right now", "नहीं|nahin|not"], english: "No, not yet." },
  { id: "where", say: ["कहाँ जा रहे हैं आप?", "Kahaan ja rahe hain aap?", "Where are you going?"], words: ["मैं|main|I", "बाज़ार|baazaar|bazaar", { m: "जा|ja|go", f: "जा|ja|go" }, { m: "रहा|raha|-ing", f: "रही|rahi|-ing" }, "हूँ|hoon|am"], english: "I'm going to the bazaar." },
  { id: "new", say: ["आप यहाँ नए हैं क्या?", "Aap yahaan naye hain kya?", "Are you new here?"], words: ["हाँ|haan|yes", "मैं|main|I", "आज|aaj|today", { m: "आया|aaya|came", f: "आई|aayi|came" }, "हूँ|hoon|have"], english: "Yes, I arrived today." },
  { id: "time", say: ["सुनिए, समय क्या हुआ?", "Suniye, samay kya hua?", "Excuse me, what's the time?"], words: ["माफ़|maaf|forgive", "कीजिए|keejiye|please do", "घड़ी|ghadi|watch", "नहीं|nahin|not", "है|hai|is"], english: "Sorry, I don't have a watch." },
  { id: "food", say: ["भूख लगी है! यहाँ अच्छा खाना कहाँ मिलेगा?", "Bhookh lagi hai! Yahaan achchha khaana kahaan milega?", "I'm hungry! Where can I get good food here?"], words: ["नानी|Naani|Grandma", "के|ke|'s", "घर|ghar|home", "में|mein|in"], english: "At my Nani's house!" },
  { id: "name", say: ["वैसे, आपकी नानी का घर कौन सा है?", "Vaise, aapki Naani ka ghar kaun sa hai?", "By the way, which house is your Nani's?"], words: ["वह|voh|that", "गुलाबी|gulaabi|pink", "घर|ghar|house"], english: "That pink house." },
];
export const streetTalk = (not?: string): Beat => { const list = STREET_TALK.filter((b) => b.id !== not); return list[Math.floor(Math.random() * list.length)]; };
