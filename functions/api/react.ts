import { languageOf } from "../../src/data/languages";
import { BadInput, cleanText, endpoint } from "../../src/server/endpoint";
import { isPerson } from "../../src/server/people";
import { react, speak } from "../../src/server/sarvam";

export const onRequestPost = endpoint(async (body) => {
  const lang = languageOf(body.lang);
  if (!isPerson(body.who)) throw new BadInput("Nobody by that name lives here.");
  const reply = await react(lang, { who: body.who, name: String(body.name ?? "").slice(0, 20), said: cleanText(body.said, 250, "Their line"), target: cleanText(body.target, 250, "Your line"), heard: cleanText(body.heard, 400, "What they heard"), score: Math.max(0, Math.min(100, Number(body.score) || 0)), passed: body.passed === true });
  return { ...reply, audio: await speak(reply.text, lang, { voice: body.who }).catch(() => null) }; // if only the voice fails, still show the words
});
