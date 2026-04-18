# StillRead — Claude Coding Guidelines

## Project Identity

- **Name**: StillRead
- **Repo**: https://github.com/Lanternko/StillRead
- **Current app shape**: Local desktop app built with Tauri. No Python backend, no sidecar server.
- **Main frontend entry**: `src/index.html`
- **Worker entry**: `src/kokoro-worker.js`
- **Desktop shell**: `src-tauri/src/main.rs`
- **Legacy note**: `FlashRead.html` and `backend/` are historical paths and should stay out of the active codebase.

---

## Versioning & Branching

- **Version format**: Two-segment, with optional suffix letters for quick fixes: `v1.2`, `v1.2a`, `v1.2b`.
- **Commit language**: English.
- **Current active line**: `v1.2` web app.
- **Main branch rule**: `main` should remain shippable.
- **Feature branches**: Use descriptive names such as `feat/web-app`, `fix/toc-splitting`, `fix/kokoro-worker`.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Single-file HTML / CSS / JS in `src/index.html` |
| Desktop shell | Tauri 2 |
| PDF parsing | Local PDF.js assets in `src/vendor/` |
| Local TTS | `kokoro-js` in `src/kokoro-worker.js` |
| Local model runtime | ONNX/WASM in worker |
| Optional TTS | OpenAI TTS, called directly from app webview |
| Fallback TTS | Web Speech API |
| Persistence | `localStorage` + IndexedDB |
| Packaging | `npm run build:desktop` |

---

## Architecture Rules

- **Single main document**: The main app UI lives in `src/index.html`.
- **One allowed split-out JS file**: `src/kokoro-worker.js` exists on purpose so Kokoro inference stays off the main thread.
- **Thin desktop shell**: Keep Tauri thin. Do not reintroduce Python, PyInstaller, sidecars, localhost APIs, or bundled ML runtimes.
- **No heavy build chain**: Keep the repo simple; avoid bundlers or framework migration.
- **No framework migration**: No React, Vue, Svelte, Tailwind, or bundler-heavy rewrite.
- **Desktop-first**: Optimize for local desktop startup, stable playback, and small release size.
- **Direct OpenAI calls only**: User API keys may only be sent directly to OpenAI.

---

## UI Language

- **Light mode direction**: Cotton / marshmallow palette. Use dusty rose accent `#785561`, cotton pink container `#fed1df`, pale editorial background `#faf9fc`.
- **Dark mode direction**: Nocturnal Archive. Use deep plum neutrals with mauve accent `#d1a7b4`.
- **Typography**: Prefer system font stacks for startup speed; only add remote fonts with strong justification.
- **Feel**: Calm, editorial, soft, minimal, but not sterile.
- **No borders by default**: Prefer layered surfaces, blur, tonal contrast, and spacing.
- **Primary layout**: Top app header, collapsible left TOC rail, main reading column, floating bottom pill toolbar.
- **Motion**: Keep transitions subtle and purposeful.

---

## Product Behaviors To Preserve

- Upload a PDF and extract readable text blocks.
- Build a TOC from detected headings.
- Read sentence-by-sentence with current sentence emphasis.
- Support word-level highlight during playback when audio timing allows.
- Offer three TTS paths:
  - Kokoro in `src/kokoro-worker.js`
  - OpenAI TTS direct from browser
  - Browser Voice fallback
- Cache generated audio in memory and IndexedDB.
- Warm the Kokoro worker after model load so first playback is less abrupt.
- Persist theme, font settings, and API key locally.

---

## Coding Style

- Use CSS variables for palette and spacing.
- Keep DOM access simple; the `$` helper is preferred.
- Keep JavaScript flat and readable.
- Make surgical edits; don't rewrite stable sections without reason.
- Prefer local assets over runtime CDNs for core paths.
- When changing UI, update the matching docs if the visual language changes materially.

---

## What Not To Do

- Don't reintroduce `FlashRead` naming in active UI or docs except when explicitly documenting history.
- Don't add a Python backend or sidecar.
- Don't move logic into multiple app files unless there is a clear runtime reason like the current Web Worker.
- Don't add unrelated tooling just to support a simple desktop app.
- Don't describe the app as a pure browser app in current docs.
