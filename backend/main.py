"""
StillRead Backend — FastAPI TTS Server
  uvicorn main:app --reload --port 8000
"""

import argparse
import io
import logging
import traceback

import numpy as np
import soundfile as sf
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from openai import OpenAI
from pydantic import BaseModel

# ── App ──────────────────────────────────────────────────────────

app = FastAPI(title="StillRead TTS")
logger = logging.getLogger("stillread")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Kokoro pipeline (lazy-loaded at startup) ─────────────────────

kokoro_pipeline = None
kokoro_ready = False
kokoro_error_msg = ""


@app.on_event("startup")
async def load_kokoro():
    global kokoro_pipeline, kokoro_ready, kokoro_error_msg
    try:
        from kokoro import KPipeline
        kokoro_pipeline = KPipeline(lang_code="a")
        kokoro_ready = True
        kokoro_error_msg = ""
        print("[Kokoro] Initialized successfully")
    except Exception as e:
        kokoro_ready = False
        kokoro_error_msg = str(e)
        print(f"[Kokoro] Failed to initialize: {e}")
        traceback.print_exc()


# ── Schemas ──────────────────────────────────────────────────────

class OpenAITTSRequest(BaseModel):
    text: str
    voice: str = "nova"
    speed: float = 1.0


class KokoroTTSRequest(BaseModel):
    text: str
    voice: str = "af_heart"
    speed: float = 1.0


# ── Routes ───────────────────────────────────────────────────────

@app.get("/health")
async def health():
    return {"status": "ok", "kokoro_ready": kokoro_ready, "kokoro_error": kokoro_error_msg}


@app.post("/tts/openai")
async def tts_openai(req: OpenAITTSRequest, x_api_key: str = Header(...)):
    """Proxy to OpenAI TTS API. API key from header, never stored."""
    try:
        client = OpenAI(api_key=x_api_key)
        response = client.audio.speech.create(
            model="tts-1",
            input=req.text,
            voice=req.voice,
            response_format="mp3",
            speed=req.speed,
        )
        # Stream the audio bytes back
        audio_bytes = response.content
        return StreamingResponse(
            io.BytesIO(audio_bytes),
            media_type="audio/mpeg",
            headers={"Content-Disposition": "inline"},
        )
    except Exception as e:
        detail = str(e)
        # Try to extract cleaner OpenAI error messages
        if hasattr(e, "message"):
            detail = e.message
        raise HTTPException(status_code=502, detail=detail)


@app.post("/tts/kokoro")
async def tts_kokoro(req: KokoroTTSRequest):
    """Generate speech locally with Kokoro. No API key needed."""
    if not kokoro_ready or kokoro_pipeline is None:
        raise HTTPException(status_code=503, detail="Kokoro model not loaded.")

    try:
        speed = max(0.5, min(4.0, req.speed))
        generator = kokoro_pipeline(req.text, voice=req.voice, speed=speed)
        segments = []
        sample_rate = 24000
        for graphemes, phonemes, audio in generator:
            if audio is not None and hasattr(audio, 'numpy'):
                arr = audio.numpy()
                if arr.ndim >= 1 and arr.size > 0:
                    segments.append(arr)
            elif isinstance(audio, np.ndarray) and audio.ndim >= 1 and audio.size > 0:
                segments.append(audio)

        if not segments:
            raise HTTPException(status_code=500, detail="Kokoro produced no audio.")

        audio_np = np.concatenate(segments)
        buf = io.BytesIO()
        sf.write(buf, audio_np, sample_rate, format="WAV")
        buf.seek(0)

        return StreamingResponse(
            buf,
            media_type="audio/wav",
            headers={"Content-Disposition": "inline"},
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Kokoro error: {e}")


# ── CLI entry point (used by Tauri sidecar) ──────────────────────

if __name__ == "__main__":
    import uvicorn

    parser = argparse.ArgumentParser(description="StillRead TTS Backend")
    parser.add_argument("--port", type=int, default=8000, help="Port to listen on")
    parser.add_argument("--host", type=str, default="127.0.0.1", help="Host to bind to")
    args = parser.parse_args()

    uvicorn.run(app, host=args.host, port=args.port)
