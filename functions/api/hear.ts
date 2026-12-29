import { languageOf } from "../../src/data/languages";
import { BadInput, endpoint } from "../../src/server/endpoint";
import { hear } from "../../src/server/sarvam";

export const onRequestPost = endpoint(async ({ audio, lang }) => {
  if (typeof audio !== "string") throw new BadInput("That recording is empty."); // 16 kHz mono WAV, about 12 seconds
  const wav = Uint8Array.from(atob(audio), (c) => c.charCodeAt(0));
  // a WAV file starts with "RIFF"
  if (wav.length < 2000 || wav[0] !== 82 || wav[1] !== 73 || wav[2] !== 70 || wav[3] !== 70) throw new BadInput("That recording is empty.");
  return { transcript: await hear(wav, languageOf(lang)) };
}, 700_000);
