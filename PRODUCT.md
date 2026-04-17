# StillRead — Product Overview

## What It Is

StillRead is a free, open-source local desktop app for listening to academic papers and long-form PDFs.  
Upload a PDF, press play, and it reads sentence by sentence with visual follow-along highlighting.

No subscription. No Python backend. No account system.

---

## Product Shape

### Layout

```text
┌─────────────────────────────────────────┐
│ Header: sidebar toggle | filename | UI  │
├──────────┬──────────────────────────────┤
│ TOC rail │ Main reading area            │
│ + filters│ (sentences, headings, text)  │
├──────────┴──────────────────────────────┤
│ Floating playback toolbar               │
└─────────────────────────────────────────┘
```

### Design Language

- **Light mode**: Cotton / marshmallow editorial palette
- **Dark mode**: Nocturnal Archive
- **Accent**: dusty rose / mauve instead of bright synthetic UI colors
- **Mood**: soft, elegant, low-noise, reading-first
- **Typography**: System font stacks (`ui-serif` for content, `ui-sans-serif` for UI) — no remote fonts, for fast cold start.

Core light theme tokens currently used in [`src/index.html`](src/index.html):

- Accent: `#785561`
- Primary container: `#fed1df`
- Base background: `#faf9fc`

Core dark theme tokens:

- Accent: `#d1a7b4`
- Base background: `#1a181b`
- Surface: `#1e1c1f`

---

## Core Features

### PDF Parsing

- Upload any PDF
- Normalize ligatures and broken glyphs
- Rejoin some hyphenated line-break words
- Detect headings and nested numbered sections
- Build a clickable TOC from those headings

### TTS Paths

**Kokoro**
- Runs in [`src/kokoro-worker.js`](src/kokoro-worker.js)
- Uses ONNX/WASM runtime inside the local app webview
- Downloads model on first use, then caches it locally
- Warms the worker after model load to reduce first-play latency

**OpenAI TTS**
- Optional
- Called directly from the app webview
- User key stays in localStorage and is only sent to OpenAI

**Browser Voice**
- Zero-download fallback
- Available immediately if Kokoro is skipped or unavailable

### Reading Experience

- Sentence-level highlighting
- Word-level highlighting during playback
- Collapsible TOC rail
- Bionic Reading toggle
- Ignore parentheses / tables / footnotes
- Speed presets and step controls

### Persistence

- Theme preference in localStorage
- Font controls in localStorage
- OpenAI API key in localStorage
- Audio cache in IndexedDB

---

## Technical Architecture

| Layer | Technology |
|-------|-----------|
| Main app | `src/index.html` |
| Desktop shell | Tauri 2 |
| Worker | `src/kokoro-worker.js` |
| PDF parsing | Local PDF.js assets in `src/vendor/` |
| Local TTS | `kokoro-js` |
| Fallback TTS | Web Speech API |
| Packaging | Tauri bundle (`dmg`) |

No Python backend or bundled sidecar are part of the current product architecture.
