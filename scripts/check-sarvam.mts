/* Tests the real Sarvam service in every language. Start the game first (npm run dev, or wrangler pages dev out for the API), then: npm run check:sarvam
   For each language it asks for a lesson, has Bulbul speak it, lets Saaras listen to that voice, and scores the result the way the game does. */
import { LANGUAGES } from "../src/data/languages";
import { scoreSpeech } from "../src/lib/score";
const site = process.env.SITE ?? "http://localhost:3000", key = process.env.SARVAM_API_KEY, base = process.env.SARVAM_BASE_URL ?? "https://api.sarvam.ai", only = process.argv.slice(2);
if (!key) { console.error("Put SARVAM_API_KEY in .env first."); process.exit(1); }
const ask = async (path: string, body: object) => { const r = await fetch(`${site}/api/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }), d = await r.json(); if (!r.ok) throw new Error(d.error); return d; };
let bad = 0;
for (const l of LANGUAGES.filter((x) => !only.length || only.includes(x.id))) {
  let step = "lesson";
  try {
    const item = { key: "r|m|Hello Nani, how are you?", kind: "reply", en: "Hello Nani, how are you?", hi: "नमस्ते नानी आप कैसी हैं", kid: "m" }, { book } = await ask("lesson", { lang: l.id, items: [item] }), made = book[item.key]; if (!made) throw new Error("no answer");
    step = "voice"; const r = await fetch(`${base}/text-to-speech`, { method: "POST", headers: { "api-subscription-key": key, "Content-Type": "application/json" }, body: JSON.stringify({ text: made.text, language_code: l.code, target_language_code: l.code, model: "bulbul:v4-flash", speaker: "kavya_hi_conversational", output_audio_codec: "wav", speech_sample_rate: 16000 }) }); if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 160)}`); const audio = (await r.json()).audios[0];
    step = "game voice"; await ask("say", { lang: l.id, text: made.text, voice: "nani" });
    step = "listening"; const { transcript } = await ask("hear", { lang: l.id, audio }), { score } = scoreSpeech(made.words.map(([hi, roman, gloss]: string[]) => ({ hi, roman, gloss })), transcript);
    step = "free chat"; const chat = await ask("chat", { lang: l.id, who: "nani", name: "", kid: "m", time: "morning", opener: made.text, heard: transcript, past: [] });
    if (score < 60) bad++; console.log(`${score >= 60 ? "OK  " : "LOW "} ${l.name.padEnd(10)} ${made.text}\n     Saaras heard: ${transcript}  (${score}% clear)\n     Nani answers: ${chat.text}  (${chat.english})`);
  } catch (e) { bad++; console.log(`FAIL ${l.name.padEnd(10)} ${step}: ${(e as Error).message}`); }
}
console.log(bad ? `\n${bad} need a look.` : "\nEvery language works."); process.exit(bad ? 1 : 0);
