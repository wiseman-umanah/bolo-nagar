import type { Line } from "./types";
/** Lines that belong to the city itself, not to one conversation. */
export const PHRASES = {
  arrived: ["बोलो नगर! बोलो नगर आ गया!", "Bolo Nagar! Bolo Nagar aa gaya!", "Bolo Nagar! We've reached Bolo Nagar!"],
  clue: ["गुलाबी घर, हरा दरवाज़ा। जल्दी आओ!", "Gulaabi ghar, hara darvaaza. Jaldi aao!", "Pink house, green door. Come quickly!"],
  bye: ["फिर मिलेंगे!", "Phir milenge!", "See you again!"],
  rain: ["बारिश!", "baarish", "It's raining"],
  correct: ["सही!", "sahi", "Correct!"],
  proud: ["नानी को तुम पर नाज़ है!", "Naani ko tum par naaz hai!", "Nani is proud of you"],
  happy: ["नानी बहुत खुश हैं!", "Naani bahut khush hain!", "Nani is very happy"],
} satisfies Record<string, Line>;
export const CLUE_WORDS = ["गुलाबी|gulaabi|pink", "घर|ghar|house", "हरा|hara|green", "दरवाज़ा|darvaaza|door"];
export const PHASE_WORDS = { morning: "सुबह|subah|morning", afternoon: "दोपहर|dopahar|afternoon", evening: "शाम|shaam|evening", night: "रात|raat|night" } as const;
