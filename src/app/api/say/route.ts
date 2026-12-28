import { languageOf } from "@/data/languages";
import { cleanText, endpoint } from "@/server/endpoint";
import { isVoice } from "@/server/people";
import { speak } from "@/server/sarvam";

export const POST = endpoint(async ({ text, voice, slow, lang }) => ({ audio: await speak(cleanText(text, 250, "Text"), languageOf(lang), { voice: isVoice(voice) ? voice : "nani", pace: slow ? 0.65 : 1 }) }));
