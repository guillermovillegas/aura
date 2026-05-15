# Aura — Ableton Companion Design Spec

**Date**: 2026-05-15 (pivot)
**Status**: Draft for review
**Supersedes**: `2026-05-15-aura-design.md` (the standalone Aura spec, archived on branch `standalone-v0`)
**Project root**: `/Users/guillermovillegas/development/aura`

---

## 1. Executive summary

Aura is repositioning from a standalone Tauri DAW into an **Ableton Live companion**: a Max for Live device (`Aura.amxd`) plus an Electron companion window that drive Ableton via the Live Object Model. The user does the work they already do — record, arrange, mix — inside Ableton; Aura adds the natural-language layer, the voice capture, and the Semantic Production Vocabulary that translates musician language ("warm," "punchy," "shimmery") into Ableton's stock devices and parameter values.

The IP is the Semantic Production Vocabulary + agent loop + capture pipeline. None of those required us to build a DAW; they're equally well-served by driving Ableton's audio engine instead of our own.

---

## 2. Why the pivot

The standalone Aura shipped 116 commits and is buildable today. But it lives with hard limits that come from re-implementing 30 years of DAW work:

- Strudel's chain API doesn't cover every FX we want (phaser/gate/preDelay are marker-only).
- Strudel has no offline renderer, so WAV stem export uses a placeholder synth.
- Plugin hosting (VST3/AU) is a v1.1+ engineering project on its own.
- The synth engine is a single subtractive patch; competing with Serum/Diva/Vital is a decade of work.

Meanwhile the target user — intermediate bedroom producers — overwhelmingly already owns and uses Ableton. They don't want a new DAW; they want their DAW to be smarter. Routing Aura's intelligence into Ableton's UI gets us:

- Real plugin hosting (the user's existing library) for free.
- Studio-grade audio engine + low-latency monitoring for free.
- A familiar workspace the user already knows.
- A distribution channel (Max for Live device store) that fits commercial norms.
- Six weeks to a working beta instead of six months to a competitive standalone.

---

## 3. Target user

Unchanged from the standalone spec: **intermediate bedroom producers on Ableton Live Suite**. The narrower platform requirement (Suite, because Max for Live ships with Suite) is the explicit trade-off. Live Standard / Intro users are deferred to v1.1 via an Electron-only path that uses Ableton Link + virtual MIDI instead of Max for Live.

---

## 4. Non-goals

- **No standalone DAW.** Aura runs inside Ableton or alongside it.
- **No song generation.** The user is still the author.
- **No plugin hosting code.** Ableton handles VST3/AU.
- **No custom audio engine.** Ableton's engine does the work.
- **No cross-DAW support in v1.** Logic / FL / Cubase deferred to v1.1 via virtual MIDI + OSC.

---

## 5. Core architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Ableton Live (Suite)                                       │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Aura.amxd  (Max for Live device on the master)     │   │
│  │  • live.path / live.object — read/write the LOM     │   │
│  │  • OSC server on 127.0.0.1:8765                     │   │
│  │  • Records selected-clip audio via Max [record~]    │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
              ▲ OSC (control + status)        ▲ audio over loopback
              │                                │
┌─────────────────────────────────────────────────────────────┐
│  Aura Companion  (Electron window, separate from Live)      │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  React UI                                            │   │
│  │  • Chat panel + voice mic                            │   │
│  │  • Semantic Production Vocabulary inspector          │   │
│  │  • Capture pill (records, ships to Basic Pitch)      │   │
│  │  • Sample browser (existing SQLite + CLAP)           │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Rust backend (Tauri main process — kept as-is)     │   │
│  │  • Anthropic HTTP (BYOK)                             │   │
│  │  • Whisper (whisper-rs)                              │   │
│  │  • Basic Pitch (ort)                                 │   │
│  │  • SQLite + CLAP sample library                      │   │
│  │  • OSC client to Aura.amxd                           │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
              ↕ HTTPS (BYOK)
       Anthropic / Freesound / etc.
```

---

## 6. What survives, what changes

### Survives (from standalone, ~40% of the codebase)

- `src-tauri/src/commands/llm.rs` — Anthropic HTTP client. Unchanged.
- `src-tauri/src/commands/transcribe.rs` — Whisper. Unchanged.
- `src-tauri/src/commands/capture.rs` — Basic Pitch. Receives audio from Max instead of MediaRecorder; otherwise identical.
- `src-tauri/src/commands/library.rs` + `dsp/clap.rs` + storage layer — sample library. Unchanged.
- `src/spv/data.ts` + `src/spv/types.ts` — Semantic Production Vocabulary entries. The *action targets* change (Ableton stock device params instead of FX IR), but the curated word→intent mappings are the asset that survives.
- `src/agent/chat.ts` — multi-turn LLM tool loop. Tool surface swaps; loop shape stays.
- `src/agent/action-stack.ts` — undo stack. Snapshots LOM operations instead of IR; same shape.
- `src/ui/Chat.tsx`, `ChatMessage.tsx`, `CapturePill.tsx`, `SampleBrowser.tsx`, `Settings.tsx`, `Onboarding.tsx`, `ErrorBoundary.tsx` — companion UI primitives. Reused.
- `src/lib/telemetry.ts` — observability. Unchanged.
- All CI / LICENSE / docs / signing infra.

### New (the actual pivot work)

- **`max-device/`** — the Max for Live device source. Forked from Producer Pal (GPL-3), customized to expose the tool surface we need + OSC.
- **`src/ableton/lom.ts`** — typed wrappers around LOM operations (set tempo, create midi clip, add device by URI, set device param, etc.). The new tool target.
- **`src/ableton/spv-mapping.ts`** — SPV entries → Ableton stock device chains. E.g., `warm@bass` → `[loadDevice("EQ Eight"), setDeviceParam("Filter Low Shelf Gain", 2), loadDevice("Saturator"), setDeviceParam("Drive", 4)]`.
- **`src/lib/osc.ts`** — OSC client to talk to `Aura.amxd`. WebSocket fallback for browsers that can't bind UDP.
- **`src/ui/CompanionApp.tsx`** — replaces `App.tsx`. Strips the DAW chrome; keeps the chat + capture + sample browser + SPV viewer.

### Shelved (archived on branch `standalone-v0`, not deleted)

- `src/ir/` — IR schema, store, transpiler, tools. The IR isn't needed; we operate on the LOM live.
- `src/engine/` — Strudel wrapper, custom synths, FX runtime. Ableton is the engine.
- `src/audio/` — quantize, route, notes-to-pattern, render. Replaced by Max-side recording + Basic Pitch + LOM MIDI write.
- `src/ui/` — Stage, TopBar, Ruler, TrackLane, Clip, Mixer, MixerStrip, Inspector, FxRack, FxModule, SynthView, KnobControl, ClipDetail, Playhead. Ableton's chrome is the chrome.
- `examples/*.aura` — replaced by `.als` template projects.
- `public/assets/909`, `808` — Ableton has Drum Racks.
- `scripts/synth-drums-node.mjs`, `scripts/fetch-drum-kits.sh`, `scripts/build-starters.ts` — no longer relevant.

---

## 7. Tool surface (LOM operations)

The agent's tool calls change from "mutate IR" to "operate on LOM." A first-pass list:

| Tool | LOM operation |
|---|---|
| `setTempo(bpm)` | `live_set.tempo = bpm` |
| `setKey(root, mode)` | `live_set.root_note` + `live_set.scale_name` (Live 12) |
| `createMidiTrack(name)` | `live_set.create_midi_track(-1)` then set `track.name` |
| `createAudioTrack(name)` | `live_set.create_audio_track(-1)` |
| `selectTrack(index_or_name)` | `live_set.view.selected_track = ...` |
| `addClipFromNotes(trackIdx, slotIdx, notes, length)` | `track.clip_slots[slotIdx].create_clip(length)` + `clip.set_notes(...)` |
| `setClipPattern(clipId, midi_events)` | `clip.set_notes(...)` |
| `loadDevice(trackIdx, uri)` | `track.load_device(...)` with built-in URIs ("ableton://EQ Eight", etc.) |
| `setDeviceParam(trackIdx, deviceIdx, paramName, value)` | `device.parameters` lookup → `param.value = value` |
| `setMixer(trackIdx, partial)` | `track.mixer_device.{volume,panning,track_activator}.value = ...` |
| `setSend(trackIdx, sendIdx, value)` | `track.mixer_device.sends[sendIdx].value = ...` |
| `applySpv(trackIdx, word, context)` | composes the actions above from `spv-mapping.ts` |
| `findSample(query, k)` | unchanged — local DB |
| `previewSample(path)` | `live_set.master_track.preview_clip(path)` if supported, else direct playback in companion |
| `dropSample(path, trackIdx, slotIdx)` | creates an audio clip pointing at the file |
| `recordCapture(durationBars)` | Max arms a record~ buffer, returns the audio after `bars` |
| `captureToMidi(audioPath, trackIdx)` | runs Basic Pitch (companion) and writes MIDI to the selected slot |

Each tool round-trips through OSC: companion calls `tool/setTempo {bpm: 90}`, Aura.amxd executes the LOM call, replies with `result/ok` or `error`. Anthropic-side schema mirrors the OSC contract one-to-one.

---

## 8. Semantic Production Vocabulary mapping (the v1 asset)

The 76 SPV entries port to Ableton stock devices. Sample mappings:

- **warm@bass** → `EQ Eight` (Low Shelf +2dB @ 120Hz) + `Saturator` (Drive 4, Mix 50%, Color Tube)
- **punchy@drums** → `Transient Master` (Attack +6) + `Compressor 2` (Threshold -16, Ratio 4:1, Attack 1ms, Release 50ms)
- **wide** → `Utility` (Width 130%) + short `Reverb` (Decay 0.2s, Wet 8%) on a return
- **shimmery@synth** → `Saturator` (Drive 2, Color Soft) + `Reverb` (Decay 4s, Predelay 30ms) send 28% + `Chorus` (Amount 30%)
- **lo-fi** → `Redux` (16→8 bit) + `EQ Eight` (HP 80Hz + LP 8kHz) + `Saturator` (Drive 2)
- **pumping** → return-based sidechain compression: `Compressor` with sidechain from kick track, Ratio 8:1, Threshold -18dB

The full mapping table lives in `src/ableton/spv-mapping.ts` as a JSON file the agent reads via tool. Same SPV format, new action vocabulary.

---

## 9. Capture pipeline (changed only at the I/O ends)

```
User clicks mic in companion
  ↓
Aura.amxd arms a [record~] buffer on a hidden track
  ↓
After clipLength (or user clicks stop), Max writes buffer to /tmp/aura-capture-XXX.wav
  ↓
Companion reads WAV → Rust analyze_capture (Basic Pitch + voice-kind classifier)
  ↓
Returns MIDI events
  ↓
Companion calls tool/addClipFromNotes on the user's selected track
  ↓
Ableton shows a new MIDI clip the user can immediately tweak
```

This is materially better than the standalone version: the user's audio interface is whatever Live is configured for, not the browser's `getUserMedia`. Latency, level, monitoring — all already correct.

---

## 10. Companion UI

Strip the DAW chrome from the standalone. Keep:

- **Top bar**: AURA logo, status (connected to Live ✓ / disconnected), Settings button, Anthropic key indicator.
- **Chat panel** (full height, primary surface): conversation, action pills with click-to-undo, voice mic, text composer.
- **Capture pill** at the bottom of chat: same UX as standalone, but recording happens inside Live.
- **Sample browser** (collapsible drawer): the existing one.
- **SPV browser** (new collapsible drawer): scrollable list of all SPV entries, click to apply to the currently-selected Live track.
- **Live status footer**: current Live tempo/key/selected track, updated via OSC push.

No timeline. No mixer. No track lanes. Those are Ableton's job.

---

## 11. Tech stack (delta from standalone)

| Layer | Choice |
|---|---|
| Desktop shell | Tauri 2.0 (unchanged) |
| Frontend | React 19 + TypeScript + Vite (unchanged) |
| UI primitives | shadcn/ui + Radix + Lucide + Framer Motion (unchanged) |
| State | Zustand + Zod (unchanged) |
| Audio capture-flow | OSC → Aura.amxd → Max `[record~]` (new) |
| Audio→MIDI | Basic Pitch (unchanged) |
| Voice→text | Whisper (unchanged) |
| LLM | Anthropic Claude BYOK (unchanged) |
| Sample DB | SQLite + sqlite-vec + LAION-CLAP (unchanged) |
| Backend language | Rust (unchanged) |
| **Max for Live device** | **JavaScript inside Max (js / [v8] object) + Max patcher** |
| **OSC** | **`osc` npm package (companion) + Max `[udpsend]/[udpreceive]` (device)** |
| **Live API access** | **`live.path` + `live.object` + `live.observer` Max objects** |
| Packaging | Electron-style installer + `.amxd` file for Max for Live |

---

## 12. License + open-core posture

- Aura companion: **MIT** (current LICENSE stands).
- Aura.amxd: forked from **Producer Pal (GPL-3)**. The Max device inherits GPL-3 obligations — patches to the device must be open source. The companion stays MIT because OSC is an API boundary; we're not statically linking GPL code.
- LAION-CLAP weights remain **CC BY-NC 4.0** — same constraint as before. If we go paid, swap the audio encoder.
- Strudel AGPL-3 *exits* the picture. The companion no longer embeds Strudel.

This is a strictly better licensing position than the standalone.

---

## 13. Risks & open questions

| Risk | Mitigation |
|---|---|
| Producer Pal's GPL-3 limits commercial flexibility | Either honor GPL (open-source the device, charge for companion + cloud), or write the device from scratch (~2 weeks extra) |
| Max for Live's JS sandbox can't run Whisper / Basic Pitch | Confirmed — those run in the Rust backend of the companion. Audio ships across via OSC + file path. |
| OSC over UDP can drop messages | Use TCP-based OSC variant or WebSocket bridge for control messages; UDP fine for status |
| Live API doesn't expose key/scale until Live 12 | We target Live 12+. Documented; v1 requires Live 12 Suite. |
| User has Live 12 Standard (no M4L) | Out of scope for v1. v1.1 ships an Electron-only path: Ableton Link + virtual MIDI + reduced tool surface. |
| Capture audio routing requires user to route their input through Live | Documented in setup. Most Ableton users already monitor through Live. |

Open questions deferred to implementation:

- Which OSC library on each side (Max ships its own; companion picks osc or osc.js)
- Whether to embed the companion as a `[jweb]` panel inside Max or keep it as a separate Electron window (initial answer: separate window — easier to develop, the audio capture flow doesn't need them co-located)
- Producer Pal vs. AbletonMCP — which to fork (likely Producer Pal for Anthropic's spotlight + MCP-native architecture)

---

## 14. MVP scope & success criteria

### In scope for v1
- Aura.amxd loads in Live 12 Suite, exposes OSC server, lists ~15 LOM tools.
- Companion connects, shows status, runs the agent loop, applies tool calls.
- SPV mapping for 30 of the 76 entries (the highest-value ones — warm, punchy, wide, shimmery, lo-fi, pumping, etc.).
- Capture: voice → MIDI clip in Live, end-to-end.
- Sample browser drops samples into Live as audio clips.
- Whisper transcription into chat composer.
- Onboarding wizard: connect to Live + Anthropic key.

### Out of scope for v1 (v1.1+)
- The other 46 SPV entries.
- Live Standard support (no M4L).
- Cross-DAW (Logic, FL, etc.).
- Sidechain auto-routing (just expose `setSend` and let the agent compose).
- Magenta-style MIDI generation tools.
- Cloud sample sync.

### Success criteria
A target user (intermediate bedroom producer on Live Suite) can, in a single 30-minute session in their existing Live project:

1. Capture a hummed bassline that becomes a MIDI clip on the right track.
2. Apply 3+ SPV mappings via chat ("make the bass warm," "punchy drums," "shimmery pad").
3. Bring up a drum sample from their indexed folder via the chat ("find me a dusty kick").
4. Hear the result through their normal Live monitoring path with their normal plugins.

Soft signals: voice/chat interactions feel natural, Live operations don't undo what the user just did manually, action pills correctly revert.

### Timeline (rough)
- Week 1: Producer Pal fork + minimal OSC + setTempo round-trips
- Week 2: 10-tool LOM surface + agent loop ported
- Week 3: 30 SPV mappings + Ableton stock device URI table
- Week 4: Capture flow end-to-end (record in Live, Basic Pitch in companion, MIDI write-back)
- Week 5: Companion UI (strip DAW, rebuild around chat + SPV browser)
- Week 6: Beta with the user; iterate.

---

## 15. What to do with the standalone work

- Branch `standalone-v0` already preserves the full standalone tree.
- Don't merge it into the Ableton companion's lineage; it sits as an archive.
- Reference it for ported code (SPV data, agent loop, capture pipeline, telemetry).
- If the Ableton companion validates with users by Week 6, **leave the standalone archived** and put energy into the companion.
- If the companion *fails* to validate (six weeks in, nobody uses it), the standalone is a real fallback — it boots, it has the DAW UI, it can be made audibly competitive.

---

## 16. Open items for the implementation plan

The first implementation plan (the foundation for the pivot) should produce ordered tasks for:

1. Branch hygiene + repo prep (already partially done — `standalone-v0` exists)
2. Producer Pal fork into `max-device/` (license note in repo)
3. Max for Live dev environment + Aura.amxd that just exposes `/setTempo`
4. OSC client in the companion + minimal `setTempo` round-trip
5. Tear out the DAW UI from `src/ui/`, archive the components
6. New `CompanionApp.tsx` replaces `App.tsx`
7. Port `src/agent/chat.ts` tool surface to LOM operations
8. Wire one SPV entry end-to-end ("warm@bass")
9. Smoke test with the user in their actual Live session

---

*End of spec.*
