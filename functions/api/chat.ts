import { languageOf } from "../../src/data/languages";
import { BadInput, cleanText, endpoint } from "../../src/server/endpoint";
import { isPerson } from "../../src/server/people";
import { chat, speak } from "../../src/server/sarvam";

const TIMES = ["morning", "afternoon", "evening", "night"];
export const onRequestPost = endpoint(async (body) => {
  const lang = languageOf(body.lang);
  if (!isPerson(body.who)) throw new BadInput("Nobody by that name lives here.");
  const past = (Array.isArray(body.past) ? body.past : []).slice(-6).flatMap((p) => ((p?.role === "user" || p?.role === "assistant") && typeof p.text === "string" && p.text ? [{ role: p.role as "user" | "assistant", content: p.text.slice(0, 300) as string }] : []));
  const reply = await chat(lang, { who: body.who, name: String(body.name ?? "").slice(0, 20), kid: body.kid === "f" ? "f" : "m", time: TIMES.includes(String(body.time)) ? String(body.time) : "morning", opener: cleanText(body.opener, 250, "Their line"), heard: cleanText(body.heard, 400, "Your line"), past });
  return { ...reply, audio: await speak(reply.text, lang, { voice: body.who }).catch(() => null) };
});
