import type { Beat, Line } from "./types";

/** What they shout when you nearly hit them. Nobody is ever hurt. */
export const SHOUTS: Line[] = [
  ["अरे! देख के चलो!", "Are! Dekh ke chalo!", "Hey! Look where you're going!"], ["धीरे! धीरे!", "Dheere! Dheere!", "Slow down!"], ["बाप रे!", "Baap re!", "Oh my!"], ["यह सड़क है, मैदान नहीं!", "Yeh sadak hai, maidaan nahin!", "This is a road, not a playground!"],
];
/** Talking your way out when Inspector Yadav catches you. */
export const CAUGHT: Beat[] = [
  { id: "licence", say: ["रुको! लाइसेंस दिखाओ!", "Ruko! Licence dikhaao!", "Stop! Show me your licence!"], words: ["माफ़|maaf|forgive", "कीजिए|keejiye|please do", "साहब|saahab|sir", "गलती|galti|mistake", "हो|ho|happen", "गई|gayi|became"], english: "Sorry sir, I made a mistake." },
  { id: "speed", say: ["इतनी जल्दी कहाँ जाना है?", "Itni jaldi kahaan jaana hai?", "Where are you off to in such a hurry?"], words: ["माफ़|maaf|forgive", "कीजिए|keejiye|please do", "अब|ab|now", "मैं|main|I", "धीरे|dheere|slowly", { m: "चलाऊँगा|chalaaoonga|I will drive", f: "चलाऊँगी|chalaaoongi|I will drive" }], english: "Sorry, I'll drive slowly now." },
  { id: "eyes", say: ["आँखें कहाँ थीं?", "Aankhen kahaan theen?", "Where were your eyes?"], words: ["साहब|saahab|sir", "मेरी|meri|my", "नानी|Naani|Grandma", "घर|ghar|home", "पर|par|at", "हैं|hain|are", "जाने|jaane|to go", "दीजिए|deejiye|please give"], english: "Sir, my Nani is at home. Please let me go." },
];
/** How taxi passengers ask. {hi} and {ro} become the place. */
export const FARES: Line[] = [
  ["{hi} चलो, जल्दी!", "{ro} chalo, jaldi!", ""], ["भैया, {hi} जाना है।", "Bhaiya, {ro} jaana hai.", ""], ["{hi} छोड़ दीजिए।", "{ro} chhod deejiye.", ""], ["{hi} चलेंगे क्या?", "{ro} chalenge kya?", ""],
];
export const THANKS: Line[] = [["शुक्रिया! यह लो पैसे।", "Shukriya! Yeh lo paise.", "Thank you! Here's the money."], ["बहुत बढ़िया ड्राइविंग!", "Bahut badhiya driving!", "Great driving!"]];
