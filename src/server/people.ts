import { envVar } from "./runtime";

// One Bulbul voice for everyone in town. "m" and "f" read the player's own line aloud.
export const VOICES: Record<string, string> = {
  nani: "roopa_hi_companion",
  kamla: "roopa_hi_market",
  verma: "manan_hi_conversational",
  raju: "rahul_hi_conversational",
  salim: "kabir_hi_conversational",
  pinky: "chhavi_hi_kids",
  dada: "ashok_hi_character",
  yadav: "anand_hi_news",
  meena: "sanchita_hi_assistant",
  bunty: "mukul_hi_suspense",
  harpal: "mahesh_hi_documentary",
  kishan: "ratan_hi_latenight_warm",
  gupta: "tarun_hi_sales",
  stranger_m: "advait_hi_character",
  stranger_f: "shreya_hi_conversational",
  m: "aditya_hi_conversational",
  f: "kavya_hi_conversational",
};
export const isVoice = (id: unknown): id is string => typeof id === "string" && Object.hasOwn(VOICES, id);
/** The Bulbul speaker for a voice id. NANI_VOICE can swap out Nani's voice. */
export const voiceFor = (id: unknown): string => {
  const v = isVoice(id) ? VOICES[id] : VOICES.nani;
  return v === VOICES.nani && envVar("NANI_VOICE") ? envVar("NANI_VOICE")! : v;
};

/** Who each character is, for the language model. */
export const PEOPLE: Record<string, string> = {
  nani: "Nani, the player's warm, witty grandmother (female). She loves feeding people and teasing them.",
  kamla: "Kamla Aunty, a loud, cheerful vegetable seller (female) who never lowers a price without drama.",
  verma: "Verma ji, a precise, polite shopkeeper (male) who runs the medicine shop. He never gives medical advice; he says to ask a doctor.",
  raju: "Raju Bhaiya, a chatty chai maker (male) who knows all the gossip and loves cricket.",
  salim: "Salim Bhai, an auto rickshaw driver (male) with big opinions about traffic and old film songs.",
  pinky: "Pinky, an energetic eight-year-old girl (female) who is mad about cricket.",
  dada: "Sharma Dada, a gentle old man (male) by the temple, a childhood friend of Nani, full of harmless stories.",
  yadav: "Inspector Yadav, a strict but secretly soft-hearted traffic policeman (male) obsessed with helmets and slow driving. He never takes money for favours.",
  meena: "Meena Madam, an efficient, dry-witted railway station master (female) who knows every timetable by heart.",
  bunty: "Director Bunty, a wildly dramatic film director (male) who sees every moment as a scene. He never quotes real films.",
  harpal: "Harpal ji, a warm, slow-talking farmer (male) who loves his buffalo and his mustard fields.",
  kishan: "Kishan, a calm boatman (male) who speaks about the river like an old friend.",
  stranger_m: "a friendly passer-by in the street (male), out on an ordinary errand and happy to chat for a minute.",
  stranger_f: "a friendly passer-by in the street (female), out on an ordinary errand and happy to chat for a minute.",
  gupta: "Gupta ji, a generous sweet-shop owner (male) who thinks sugar solves everything.",
};
export const isPerson = (id: unknown): id is string => typeof id === "string" && Object.hasOwn(PEOPLE, id);
