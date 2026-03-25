# StillRead — Claude Coding Guidelines

## Project Identity

- **Name**: StillRead (formerly FlashRead — do NOT introduce any "FlashRead" references)
- **Repo**: https://github.com/Lanternko/StillRead
- **What it does**: Free, open-source macOS desktop app that reads academic papers and long-form PDFs aloud, sentence by sentence, with word-level highlighting. Kokoro TTS runs locally — no subscription, no cloud.

---

## Versioning & Branching

- **Version format**: Two-segment — `v1.0`, `v1.0a`, `v1.0b`, … then `v1.1`. Never three-segment (`1.0.0`).
- **Bug fix versioning**: After each bug fix, append the next alphabet letter to the current version (e.g. `v1.1` → `v1.1a` → `v1.1b` → …). Roll to the next minor version (e.g. `v1.2`) only for feature releases.
- **Main branch**: Stable releases only. Every merge to `main` should be shippable.
- **Feature / fix branches**: All development happens on branches (e.g. `fix/stitch1-redesign`, `feat/kokoro-onnx`). Merge to `main` when stable.
- **Commit language**: English. Keep messages concise, focus on "why" not "what".
- **Solo developer pace**: Don't over-engineer version numbers or changelogs. Keep it lean.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Desktop shell | Tauri v2 (Rust) |
| Frontend | Single-file HTML / CSS / JS (`src/index.html`) |
| PDF parsing | PDF.js (CDN) |
| Backend sidecar | Python 3.12 + FastAPI (`backend/`) |
| Local TTS | Kokoro v0.9+ (bundled as `stillread-backend`) |
| Optional TTS | OpenAI TTS (user brings own API key) |
| Platform | macOS Apple Silicon (M1–M4), minimum macOS 12.0 |
| Distribution | DMG |

---

## Architecture Rules

- **Single-file frontend**: All HTML, CSS, and JS live in `src/index.html`. No build step, no framework, no bundler. Keep it that way.
- **Sidecar backend**: The Python FastAPI server is packaged as a standalone binary (`src-tauri/resources/stillread-backend`). Users never need Python installed.
- **Tauri v2 overlay titlebar**: `titleBarStyle: "overlay"` + `hiddenTitle: true` in `tauri.conf.json`. The whole `#titlebar` div has `data-tauri-drag-region`. Interactive children use `-webkit-app-region: no-drag`.
- **No external JS dependencies** in the frontend (except PDF.js via CDN).
- **LocalStorage only** for user preferences (theme, font size, API key). Never send user data to our servers.

---

## Core Product Features

### PDF → Sentences
Upload any PDF. The app extracts text with ligature normalization, detects headings (font size, numbering patterns, common titles), and builds a navigable Table of Contents.

### Text-to-Speech
- **Kokoro** (default, free, local): Runs entirely on-device. 24kHz WAV. English voice `af_heart`.
- **OpenAI TTS** (optional fallback): 6 voices. Requires user's own API key stored in localStorage.
- Speed: 0.5×–4.0×. Click ± for 0.1× steps. Click the speed number for preset popup. Long-press ± for rapid change.

### Reading Experience
- **Sentence-level highlighting**: One sentence active at a time, everything else dims.
- **Word-level highlighting**: Current word lights up in sync with audio via `requestAnimationFrame`.
- **Spacebar** toggles play/pause. Mac media keys supported via MediaSession API.
- **Content filters**: Ignore parentheses, tables, footnotes/refs. Bionic Reading mode. All togglable in real-time.

### Audio Caching
- In-memory cache for instant replay of recent sentences.
- IndexedDB persistent cache (up to 200 entries). Cache key includes voice + speed + text.

---

## UI/UX Design Principles

- **"The Weightless Editorial"** — Light mode default. Dusty rose accent (`#785561`), plum containers (`#fed1df`), Noto Serif + Work Sans fonts.
- **Dark mode available** — Warm off-black (`#1a1814`) with gold accents (`#c9a86c`). Toggle via sun/moon icon. Preference persists.
- **Content-first**: Reading area takes maximum space. Controls are minimal and peripheral.
- **No borders**: Boundaries via background shifts and negative space, not 1px lines.
- **Glassmorphism**: Titlebar and floating toolbar use `backdrop-filter: blur(20px)` with semi-transparent backgrounds.
- **Floating pill toolbar**: Fixed at bottom center, `border-radius: 9999px`. Play button is semi-transparent (`opacity: 0.72`), full opacity on hover.
- **Collapsible sidebar**: 260px wide, animated collapse. Toggle button always visible in titlebar. When collapsed, "StillRead" brand label appears below titlebar as upload trigger.

---

## Coding Style

- **CSS variables** for all colors/spacing — defined in `:root` (dark) and `:root.light` (light).
- **No CSS frameworks**. Hand-written CSS only.
- **`$` helper**: `const $ = id => document.getElementById(id);` — use this for all DOM lookups.
- **Event delegation** where possible. Keep JS flat (no classes, no modules — it's all in one IIFE).
- **Preserve existing JS** when making CSS/HTML changes. Target edits surgically — don't rewrite working functions.
- **Font stack**: `'Noto Serif', Georgia, serif` for body text. `'Work Sans', sans-serif` for UI labels. `'JetBrains Mono', monospace` for code/numbers.

---

## What NOT to Do

- Don't add npm packages to the frontend. No React, no Svelte, no Tailwind.
- Don't create separate `.css` or `.js` files. Everything stays in `index.html`.
- Don't use three-segment version numbers.
- Don't push directly to `main` without confirming stability.
- Don't add borders — use background shifts, tonal nesting, or spacing.
- Don't use pure white `#FFFFFF` in dark mode.
- Don't transmit the OpenAI API key anywhere except directly to OpenAI's endpoint.
