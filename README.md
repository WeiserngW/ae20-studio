# AE-20 Live Stage & Studio Suite (PWA)

Offline-first Vanilla HTML/CSS/ES Modules Progressive Web App for controlling and editing the **Roland Aerophone AE-20** live on stage via **Web MIDI + Roland SysEx** on macOS, iPad (Landscape), and iPhone 14 Pro.

---

## Features & 6 Views

1. **`view-library` (★ Favorite เสียง)**: Editable multi-page Favorite Sound Pads (`ชุดกันตาย All-Rounder` 15-sound default), zero-scroll auto-fit grid, 265 Factory Presets + 600 User Scenes browser (`U01`–`U12`), full-screen **🎤 Perform Mode**, **12-Key Warm Ambient Pad Synth**, **12-Preset Stage Sample Pads** (with custom `.mp3`/`.wav`/`.m4a` offline IndexedDB upload), **Smart 4-Voice Harmonizer**, **NuEVI/Brecker MIDI Rotator**, and **Gate Hold / Freeze Chord**.
2. **`view-editor` (แต่งเสียง / Editor)**: 4-Part Layer Editor & 4-Channel Vertical Mixer with 60fps live VU meters, per-part Mono/Poly/Tone, EQ & Master FX, A/B Compare, Breath Curve & Bite Control SysEx editor, S1/S2 Assign, and Live AE-20 Fingering Visualizer + Altissimo Guide.
3. **`view-ai` (✨ AI ผู้ช่วย)**: Gemini Interactions API / Claude sound-design copilot with live AE-20 MIDI/SysEx action execution and automatic Offline Fallback.
4. **`view-stage` (Live Setlist)**: KeyStage-style Multiple Setlists (`Song → Sections`), Tap BPM, Transpose, Dark Stage, Stage Lock, Panic (`CC#120`/`CC#123`), Quick Stage Dock, and **🩺 Pre-Gig Self-Test** diagnostic modal.
5. **`view-midi` (แป้นเหยียบ MIDI)**: Foot-controller MIDI Learn mapping & real-time MIDI TX/RX monitor.
6. **`view-patcher` (สร้างไฟล์ `.SVD`)**: Binary Bank `U05` (`U05-01`–`U05-18`) `.SVD` backup reader and patcher.

---

## Module Architecture (`js/`)

Zero-build Native ES Modules (`<script type="module" src="./js/main.js">`):

| Module | Responsibility |
|---|---|
| `js/state.js` | Shared reactive state (`S`), `EventTarget` bus (`bus`), `SCENES_U05`, persistence/migration, toast, PWA registration |
| `js/midi-sysex.js` | Web MIDI setup, auto-reconnect, MIDI Learn, Roland AE-20 SysEx (`rolandChecksum`, `RQ1`/`DT1`, `pingAe20SysEx`, `CC#120`) |
| `js/stage-setlist.js` | `view-stage` setlists, sections, Tap BPM, Transpose, Dark Stage, Stage Lock, Pro Workstation strip, Pre-Gig Self-Test |
| `js/library-editor.js` | `view-library` & `view-editor` (Favorites, 265 Presets, 4-Part Editor, 4-Ch Mixer + VU, Fingering Visualizer) |
| `js/audio-engine.js` | 12-Key Warm Ambient Pad Web Audio Synth, Stage Sample Pads (IndexedDB), Smart 4-Voice Harmonizer, MIDI Rotator, Freeze Chord |
| `js/svd-patcher.js` | `view-patcher` binary `.SVD` reader & patcher |
| `js/ai-copilot.js` | `view-ai` Gemini/Claude copilot, Offline Fallback, Cloud Sync |
| `js/main.js` | Application bootstrap & module initialization entry point |

---

## Hardware & Device Setup

### macOS
- Open in **Google Chrome** or **Microsoft Edge** (Web MIDI + SysEx supported natively).
- Connect AE-20 via USB-C (`AE-20 Menu → System → USB Driver = GENERIC`) or Bluetooth MIDI (via **Audio MIDI Setup → MIDI Studio → Bluetooth**).

### iPad / iPhone
- For **Web MIDI + SysEx** on iPadOS/iOS, open the PWA URL in **Web MIDI Browser** or **Bluefy** (standard iOS Safari does not expose Web MIDI).
- Pair AE-20 via BLE MIDI in the browser's Bluetooth menu, and optionally pair AE-20 Bluetooth Audio for Stage Sample Pads & Warm Ambient Pad playback through AE-20 speakers/output.
- Run **🩺 Pre-Gig Self-Test** (from `⚙` menu or `Live Setlist`) before every show to verify Web MIDI, SysEx latency, AA battery level, Service Worker offline cache, and IndexedDB sample storage.

---

## Local Development & Multi-Platform Deployment

Run locally with any static server (required for ES Modules & Service Worker):

```bash
python3 -m http.server 8080
```

Pushing to `main` on GitHub (`WeiserngW/ae20-studio`) auto-deploys simultaneously to:
- **Cloudflare Pages** (`functions/api/ai-chat.js`, set Secret `USER_GEMINI_API_KEY`)
- **Netlify** (`netlify.toml` + `netlify/functions/ai-chat.mjs`, supports `USER_GEMINI_API_KEY` or Netlify AI Gateway)
- **GitHub Pages** (static PWA with automatic Offline AI Fallback)
