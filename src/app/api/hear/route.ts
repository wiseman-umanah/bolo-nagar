import { languageOf } from "@/data/languages";
import { BadInput, endpoint } from "@/server/endpoint";
import { hear } from "@/server/sarvam";

export const POST = endpoint(async ({ audio, lang }) => {
  if (typeof audio !== "string") throw new BadInput("That recording is empty."); // 16 kHz mono WAV, about 12 seconds
  const wav = Buffer.from(audio, "base64"); if (wav.length < 2000 || wav.toString("latin1", 0, 4) !== "RIFF") throw new BadInput("That recording is empty.");
  return { transcript: await hear(wav, languageOf(lang)) };
}, 700_000);
