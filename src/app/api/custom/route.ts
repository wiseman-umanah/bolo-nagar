import { languageOf } from "@/data/languages";
import { cleanText, endpoint } from "@/server/endpoint";
import { translate } from "@/server/sarvam";
export const POST = endpoint(({ text, speaker, lang }) => translate(cleanText(text, 120, "Your message"), languageOf(lang), speaker));
