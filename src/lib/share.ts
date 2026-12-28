import { LANGUAGE } from "./lingo";
const RECORDING = `my-${LANGUAGE.name.toLowerCase()}.wav`;
export function download(url: string, name: string) { const a = document.createElement("a"); a.href = url; a.download = name; a.click(); if (url.startsWith("blob:")) setTimeout(() => URL.revokeObjectURL(url), 5000); }
/** Opens the phone's share sheet, or downloads the recording. */
export async function shareVoice(wav: Blob) {
  const file = new File([wav], RECORDING, { type: "audio/wav" });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if ((e as Error).name === "AbortError") return; } }
  download(URL.createObjectURL(file), RECORDING);
}

export const missionText = (mission: number, words: number) => `I just completed Mission ${mission} in Bolo Nagar, an open-world Indian game where you have to speak ${LANGUAGE.name} to get anything done! ${words} words learned so far. Can you beat me? #BoloNagar`;
/** The public address of the game, or nothing when it runs from a file or a preview. */
export const shareLink = () => (/^https?:$/.test(location.protocol) && location.origin !== "null" && location.hostname !== "localhost" ? location.origin + location.pathname : "");
/** Opens the phone's share sheet with the certificate attached. Returns false if there isn't one. */
export async function shareMission(text: string, picture: HTMLCanvasElement | null): Promise<boolean> {
  if (!navigator.share) return false; const data: ShareData = { title: "Bolo Nagar", text, ...(shareLink() ? { url: shareLink() } : {}) };
  try {
    const blob = picture && (await new Promise<Blob | null>((done) => picture.toBlob(done, "image/png"))), file = blob && new File([blob], "bolo-nagar.png", { type: "image/png" });
    await navigator.share(file && navigator.canShare?.({ files: [file] }) ? { ...data, files: [file] } : data); return true;
  } catch (e) { return (e as Error).name === "AbortError"; }
}
