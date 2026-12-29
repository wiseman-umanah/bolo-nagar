import { languageOf } from "../../src/data/languages";
import { cleanText, endpoint } from "../../src/server/endpoint";
import { translate } from "../../src/server/sarvam";

export const onRequestPost = endpoint(({ text, speaker, lang }) => translate(cleanText(text, 120, "Your message"), languageOf(lang), speaker));
