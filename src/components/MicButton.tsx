import { useEffect, useRef } from "react";
import { audio, stopRecording } from "@/lib/voice";
/** Hold to talk. Draws the live sound wave while recording. */
export function MicButton({ recording, stream, disabled, start }: { recording: boolean; stream: MediaStream | null; disabled?: boolean; start: () => void }) {
  const wave = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = wave.current!.getContext("2d")!; g.clearRect(0, 0, 220, 28); if (!stream) return;
    const c = audio(), source = c.createMediaStreamSource(stream), meter = c.createAnalyser(), data = new Uint8Array(64); meter.fftSize = 128; source.connect(meter); let frame = 0;
    const draw = () => { meter.getByteFrequencyData(data); g.clearRect(0, 0, 220, 28); g.fillStyle = "#2b1b3a"; for (let i = 0; i < 20; i++) { const h = Math.max(1, Math.round((data[i + 1] / 255) * 7)); g.fillRect(i * 11, (7 - h) * 4, 8, h * 4); } frame = requestAnimationFrame(draw); };
    draw(); return () => { cancelAnimationFrame(frame); source.disconnect(); g.clearRect(0, 0, 220, 28); };
  }, [stream]);
  return (
    <>
      <canvas ref={wave} width={220} height={28} className="wave" aria-hidden />
      <button data-mic className={`hot big ${recording ? "on" : ""}`} disabled={disabled} onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => { e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* fine */ } start(); }} onPointerUp={stopRecording} onPointerCancel={stopRecording}>{recording ? "Listening..." : "Hold to talk"}</button>
    </>
  );
}
