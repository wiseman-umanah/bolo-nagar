import { languageOf } from "../../src/data/languages";
import { endpoint, cleanText } from "../../src/server/endpoint";
import { isVoice } from "../../src/server/people";
import { speak } from "../../src/server/sarvam";

export const onRequestPost = endpoint(async ({ text, voice, slow, lang }) => ({ audio: await speak(cleanText(text, 250, "Text"), languageOf(lang), { voice: isVoice(voice) ? voice : "nani", pace: slow ? 0.65 : 1 }) }));
