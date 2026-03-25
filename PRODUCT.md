# StillRead — Product Overview

## What It Is

StillRead is a free, open-source macOS desktop app for listening to academic papers and long-form PDFs. Upload a PDF, press play, and the app reads it sentence by sentence with word-level highlighting — so you can follow along, skip around, or just listen.

No subscription. No cloud processing. Kokoro TTS runs entirely on your machine.

---

## UI/UX Design

### Layout

The interface is split into three zones:

```
┌─────────────────────────────────────────┐
│  Header: logo | upload | settings       │
├──────────┬──────────────────────────────┤
│  Chapter │  Reading area                │
│  sidebar │  (sentences, headings)       │
│  (TOC)   │                              │
├──────────┴──────────────────────────────┤
│  Playback toolbar                       │
└─────────────────────────────────────────┘
```

### Design Principles

- **Calm and readable** — warm gold accents (`#c9a86c`) on a dark neutral background. Light mode available with a cream/tan palette.
- **Content-first** — the reading area takes up most of the window. Controls stay out of the way at the bottom.
- **Sentence-level focus** — only one sentence is highlighted at a time. Everything else recedes visually.
- **No clutter** — filter options, font settings, and API keys are tucked behind toggles. The default view is clean.

### Theme

- Default: dark mode (warm off-black background, gold highlights)
- Light mode available via toggle (top-right moon/sun icon)
- Preference persists across sessions

### Typography Controls

Accessible via the **Aa** button (top-right):
- Font size: 14–22px (default 17px)
- Line height: 1.5–2.5 (default 1.95)
- Changes apply immediately and persist

---

## Core Features

### PDF Parsing

- Upload any `.pdf` — academic papers, books, articles
- Extracts text with ligature normalization (`fi`, `fl`, `ffi`, etc.)
- Detects headings automatically using font size, capitalization, and common patterns (`1.`, `2.1`, `Abstract`, `Introduction`, `References`, etc.)
- Builds a table of contents from detected structure

### Chapter Sidebar (TOC)

- Auto-generated from document headings (h1/h2/h3)
- Hierarchical indentation
- Click any chapter to jump instantly
- Highlights current section as you read

### Text-to-Speech

**Kokoro (default, free, local)**
- Runs entirely on your Mac — no API key, no internet
- 24kHz WAV audio, single English voice
- Speed: 0.5×–4.0× (native up to 1.3×, browser playbackRate above that)
- Starts automatically with the app

**OpenAI TTS (optional)**
- Requires your own API key (stored locally only, never sent to our servers)
- 6 voices: alloy, echo, fable, onyx, nova, shimmer
- Speed: 0.25×–4.0×
- If Kokoro fails to load, app warns you and offers OpenAI as fallback

### Playback Controls

- **Play / Pause** — large circular button, center of toolbar
- **Previous / Next sentence** — skip backward or forward one sentence
- **Speed slider** — 0.5×–4.0×, adjustable mid-playback
- **Voice selector** — switch between Kokoro and OpenAI voices
- **Mac media keys** — play/pause/skip work from keyboard or Touch Bar
- **Progress counter** — shows current sentence / total sentences

### Word-Level Highlighting

As audio plays, the current word lights up in the reading area. Synced via `requestAnimationFrame` for smooth animation. Pausing stops the highlight in place.

### Content Filters

Toggleable checkboxes that clean up the text before reading:

| Filter | What it does |
|--------|-------------|
| Ignore `( )` | Strips parenthetical content — removes citation noise |
| Ignore tables | Replaces numeric-heavy blocks with `[Table N]` placeholder |
| Ignore footnotes / refs | Skips small-font bottom-of-page content |
| Bionic Reading | Bolds the first ~45% of each word — aids focus and skimming |

Filters apply in real-time without reloading the document.

### Audio Caching

- **Memory cache** — instant replay for recently heard sentences
- **IndexedDB cache** — persists across sessions, up to 200 entries
- Cache key includes voice, speed, and text — so changing settings correctly re-fetches
- Auto-cleanup removes oldest entries when limit is reached

### Settings

- **OpenAI API key** — stored in browser localStorage only, never transmitted except directly to OpenAI
- **Font size / line height** — persistent
- **Theme** — persistent
- **No account required** for any feature except OpenAI TTS

---

## Technical Architecture

| Layer | Technology |
|-------|-----------|
| Desktop shell | Tauri v2 (Rust) |
| Frontend | HTML / CSS / JS (single file) |
| PDF rendering | PDF.js |
| Backend | Python 3.12, FastAPI |
| Local TTS | Kokoro v0.9+ |
| Distribution | macOS DMG (Apple Silicon) |

The Python backend runs as a bundled sidecar binary — users don't need Python installed. The app manages the backend process lifecycle automatically (starts on launch, stops on quit).

---

## Supported Platform

- **macOS** — Apple Silicon (M1/M2/M3/M4)
- Minimum macOS version: 12.0 (Monterey)
- Intel Mac support: not currently available

---

## Download

[Latest release →](https://github.com/Lanternko/StillRead/releases/latest)

Install: open the DMG, drag StillRead to Applications, launch from Spotlight or Launchpad.
