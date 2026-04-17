import { KokoroTTS } from "./vendor/kokoro.web.js";

let tts = null;
let initPromise = null;
let warmupPromise = null;

function getErrorMessage(err) {
  if (err instanceof Error) return err.message;
  return String(err);
}

function toMonoWavBlob(samples, sampleRate) {
  const pcm = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }

  const dataSize = pcm.length * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset, value) => {
    for (let i = 0; i < value.length; i++) {
      view.setUint8(offset + i, value.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < pcm.length; i++, offset += 2) {
    view.setInt16(offset, pcm[i], true);
  }

  return new Blob([buffer], { type: "audio/wav" });
}

async function init() {
  if (tts) return tts;
  if (!initPromise) {
    initPromise = KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
      dtype: "q8",
      device: "wasm",
      progress_callback: (progress) => {
        self.postMessage({ type: "progress", progress });
      }
    })
      .then((instance) => {
        tts = instance;
        self.postMessage({ type: "ready", voices: Object.keys(tts.voices) });
        return tts;
      })
      .catch((err) => {
        initPromise = null;
        self.postMessage({ type: "error", error: getErrorMessage(err) });
        throw err;
      });
  }
  return initPromise;
}

async function warmup() {
  if (warmupPromise) return warmupPromise;
  warmupPromise = (async () => {
    const instance = await init();
    const audio = await instance.generate("StillRead is ready.", {
      voice: "af_heart",
      speed: 1.0,
    });
    return {
      blob: toMonoWavBlob(audio.data, audio.sampling_rate ?? audio.sample_rate ?? 24000),
      sampleRate: audio.sampling_rate ?? audio.sample_rate ?? 24000,
    };
  })().catch((err) => {
    warmupPromise = null;
    throw err;
  });
  return warmupPromise;
}

init().catch(() => {});

self.addEventListener("message", async (e) => {
  const { id, text, voice, speed, type } = e.data;
  try {
    if (type === "warmup") {
      await warmup();
      self.postMessage({ type: "warmup-done" });
      return;
    }

    const instance = await init();
    const audio = await instance.generate(text, {
      voice: voice || "af_heart",
      speed: speed || 1.0,
    });
    const blob = toMonoWavBlob(audio.data, audio.sampling_rate ?? audio.sample_rate ?? 24000);
    self.postMessage({ type: "tts-done", id, blob });
  } catch (err) {
    if (type === "warmup") {
      self.postMessage({ type: "warmup-error", error: getErrorMessage(err) });
      return;
    }
    self.postMessage({ type: "tts-error", id, error: getErrorMessage(err) });
  }
});
