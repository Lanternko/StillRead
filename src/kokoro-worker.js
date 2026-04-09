import { KokoroTTS } from "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js";

let tts = null;

async function init() {
  try {
    tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
      dtype: "q8",
      device: "wasm",
      progress_callback: (progress) => {
        self.postMessage({ type: "progress", progress });
      }
    });
    self.postMessage({ type: "ready", voices: Object.keys(tts.voices) });
  } catch (err) {
    self.postMessage({ type: "error", error: err.message });
  }
}

init();

self.addEventListener("message", async (e) => {
  const { id, text, voice, speed } = e.data;
  if (!tts) {
    self.postMessage({ type: "tts-error", id, error: "Model not loaded yet" });
    return;
  }
  try {
    const audio = await tts.generate(text, { voice: voice || "af_heart", speed: speed || 1.0 });
    const blob = audio.toBlob();
    self.postMessage({ type: "tts-done", id, blob });
  } catch (err) {
    self.postMessage({ type: "tts-error", id, error: err.message });
  }
});
