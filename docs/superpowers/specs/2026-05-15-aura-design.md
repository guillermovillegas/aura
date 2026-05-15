# Aura — Design Spec

**Date**: 2026-05-15
**Status**: Draft for review
**Project root**: `/Users/guillermovillegas/development/aura`

---

## 1. Executive summary

Aura is a Mac-only desktop application that lets intermediate bedroom producers compose music by directing — not engineering. The user hums, sings, beatboxes, or describes; Aura captures it as a real instrument part (quantized, in key, on the grid), then lets the user direct effects, mixing, and sound design through natural language. The differentiator is a **Semantic Production Vocabulary** that translates musician language ("bounce," "grit," "warm," "wide") into specific DSP actions across a curated toolkit of synths and effects.

Aura does **not** generate full songs. The user is always the author; the AI is the engineer.

---

## 2. Problem & motivation

Modern DAWs (Ableton, Logic, FL Studio) require deep technical fluency: signal flow, plugin chains, MIDI quantization, sound design, mixing. This locks out musicians who have ideas but lack the engineering vocabulary.

Existing AI music tools split into two camps:
- **Generative** (Suno, Udio, Mozart AI, Lyria): the user prompts; the AI produces a finished stem or song. The user is the consumer of an output, not the author of a part.
- **Point AI plugins** (iZotope Neutron, Sonible smart:EQ, RoEx): one-off assistants inside a DAW the user must already know.

Neither serves the bedroom producer who *has* the musical idea (a melody, a beat, a vibe reference) but is slowed down by every technical step between idea and result.

---

## 3. Target user

**Intermediate bedroom producers.** DAW-fluent enough to know what compression and a low-pass filter are, but tired of the tedious parts: hunting for samples, tweaking plugin chains, building synth patches, dialing in mix balance. They have plugin libraries (Serum, Diva, Kontakt) on their machines today.

Not the target for v1:
- Complete beginners who can't read music or describe sounds
- Pro engineers who already love the technical work
- Content creators who just want a 15-second loop fast

---

## 4. Non-goals

Explicit statements of what Aura is **not**, so scope stays honest.

- **No full-song generation.** No "type a prompt, get a finished song." Generation is allowed only for parts the user explicitly delegates (e.g., "give me chord pads").
- **No real-time stem cloud generation.** All audio comes from local synthesis, local samples, or the user's captured audio.
- **No plugin hosting in v1.** AU/VST3 hosting is deferred to v2.
- **No collaboration / cloud sync** in v1.
- **No mobile app.** Desktop only.
- **No teaching / tutorial mode.** Aura assumes basic DAW literacy.

---

## 5. Core concepts

### 5.1 Semantic Production Vocabulary (SPV)

The core IP. A curated mapping from descriptive musician language to specific DSP actions, context-aware.

Example mappings:

| Word | Context | Action |
|---|---|---|
| "warm" | bass | low-shelf +2 dB @ 120 Hz + tape saturation 4 dB |
| "warm" | vocal | high-shelf cut −2 dB @ 8 kHz + soft analog comp |
| "punchy" | drums | transient shaper attack +6 + tight comp ratio 4:1 |
| "punchy" | bass | transient shaper attack +4 + parallel compression |
| "bounce" | full mix | sidechain duck on bass from kick |
| "bounce" | melodic | LFO on amp at ¼ note |
| "wide" | any | stereo spread + short Haas (12 ms) + reverb width 80% |
| "shimmery" | synth | OSC detune ±12¢ + slow LFO on filter cutoff + 14% reverb send |
| "grit" | guitar/vocal | soft clip + harmonic saturation |
| "grit" | drums | bitcrush 12-bit + saturation |

The SPV is **structured data** (JSON), not prompt engineering. The LLM is given the relevant rows for the current context and emits tool calls against the underlying DSP actions. This makes behavior predictable, auditable, and improvable independently of any model version.

The SPV is the asset that compounds over time. Every user session can suggest new entries; curation is ongoing product work.

### 5.2 The IR (Intermediate Representation)

The single source of truth for a session. JSON, Zod-validated. Every action — UI click, voice command, chat input — produces an IR mutation. The IR compiles down to Strudel source for the audio engine to play, and is rendered as the DAW UI for the user to see and edit.

A skeleton:

```ts
type ProjectIR = {
  version: 1;
  meta: { tempo: number; key: { root: string; mode: 'major'|'minor' }; timeSig: [number, number] };
  tracks: TrackIR[];
  returns: ReturnIR[];   // FX return buses
  master: BusIR;
  arrangement: { length: number };
};

type TrackIR = {
  id: string;
  name: string;
  color: string;
  kind: 'synth' | 'drum' | 'sample' | 'audio';
  source?: 'hummed' | 'beatboxed' | 'generated' | 'sampled' | 'recorded';
  instrument: InstrumentIR;
  clips: ClipIR[];
  mixer: { volume: number; pan: number; sends: { id: string; amount: number }[]; mute: boolean; solo: boolean };
  fx: FxIR[];
};

type ClipIR = {
  id: string;
  start: number;        // in beats
  length: number;       // in beats
  pattern?: string;     // Strudel mini-notation, when applicable
  notes?: NoteIR[];     // explicit MIDI events
  audio?: AudioRef;     // for sample-based clips
  meta: { sourceTake?: string; quantize?: number; keySnap?: number };
};

type InstrumentIR =
  | { engine: 'subtractive'; patch: SubPatch }
  | { engine: 'fm'; patch: FmPatch }
  | { engine: 'sampler'; sampleSet: string }
  | { engine: 'drumKit'; kitId: string };

type FxIR = { id: string; type: FxType; params: Record<string, number>; enabled: boolean };
type FxType = 'eq' | 'comp' | 'saturate' | 'reverb' | 'delay' | 'filter' | 'distort' | 'chorus' | 'pitch' | 'transient' | 'spread';
```

Round-trip property: any IR can be compiled to Strudel source; any change in the code pane re-parses back to IR. The user can edit from either side.

### 5.3 Capture pipeline

Capture is the killer feature. Single-button flow:

1. User clicks the mic. It arms (red, pulsing).
2. User makes sound (humming, singing, beatboxing, plucking guitar).
3. User clicks again to stop.
4. Aura analyzes:
   - **Onset detection** (Aubio) → bar/beat boundaries
   - **Pitch tracking** (Basic Pitch ONNX for polyphonic, CREPE for monophonic) → MIDI notes
   - **Voice classifier** (small CNN on MFCC) → distinguishes hum / sing / beatbox / pluck
   - **Tempo/key alignment** → snap to session
5. Result rendered as a new clip on a new track, defaults intelligent:
   - Hum → MIDI on Bass or Synth track (range-dependent)
   - Beatbox → drum trigger pattern on Drums track
   - Sung melody (with formants) → MIDI on Keys track
6. Capture metadata stored on the clip (`source: 'hummed'`, `quantize: 0.8`, `keySnap: 1.0`). User can re-quantize at any time.

---

## 6. Architecture

### 6.1 Process model

```
┌─────────────────────────────────────────────────────────────┐
│ Tauri main process (Rust)                                   │
│  • File I/O, project save/load                              │
│  • Sample indexer + CLAP embeddings (via ort/candle)        │
│  • Whisper (whisper-rs) — voice → text                      │
│  • Anthropic HTTP client (BYOK)                             │
│  • Basic Pitch (ort) — audio → MIDI                         │
│  • MIDI I/O (midir)                                         │
│  • IPC to WKWebView (tauri::Invoke)                         │
└─────────────────────────────────────────────────────────────┘
            ↕
┌─────────────────────────────────────────────────────────────┐
│ WKWebView (renderer)                                        │
│  • React + TypeScript + Vite                                │
│  • IR store (Zustand) + Zod validation                      │
│  • Strudel audio engine (WebAudio + AudioWorklet)           │
│    - superdough synths/samples                              │
│    - orbits routed per track                                │
│    - FX graphs per track + return buses                     │
│  • DAW UI (shadcn/ui + hand-built timeline/mixer/FX rack)   │
│  • CodeMirror 6 (code pane)                                 │
│  • WaveSurfer.js (waveform displays)                        │
│  • LLM agent loop (calls Rust → Anthropic)                  │
└─────────────────────────────────────────────────────────────┘
            ↕ (only when needed)
┌─────────────────────────────────────────────────────────────┐
│ External APIs (cloud, optional, BYOK)                       │
│  • Anthropic Claude (planner, tool calls)                   │
│  • Freesound API (sample search) — optional                 │
└─────────────────────────────────────────────────────────────┘
```

### 6.2 Audio engine: Strudel

Strudel runs in the WebView. Each Aura `track` maps to one Strudel `orbit` (audio bus). Track-level FX attach to the orbit. Return tracks are separate orbits receiving sends.

For sounds beyond Strudel's built-ins, Aura ships:
- **Subtractive synth** — 2 osc (saw/square/tri/sine/noise), 1 multi-mode filter, 2 ADSR envelopes, 2 LFOs, FX bus
- **FM synth** — 4 operators, basic algorithm grid
- **Sampler** — supports multi-velocity, looping, pitch-tracking
- **Drum sampler** — pad-based, swappable kits

These are implemented as Strudel custom synthdefs (in superdough) + parameter schemas exposed to the IR.

### 6.3 LLM agent loop

1. User input arrives (text or transcribed voice).
2. Frontend assembles context: current IR snapshot (or relevant subset), recent message history, SPV entries relevant to mentioned terms, sample-bank index (paths + tags only, not audio).
3. Rust backend calls Anthropic with the context + tool definitions. Prompt cache is populated with the heavy static parts (SPV, schema, docs).
4. Claude emits one or more tool calls (`addClip`, `setFx`, `setSend`, etc.).
5. Each tool call is validated against the IR schema (Zod). Failures re-prompt with the error.
6. Successful mutations apply to the IR store. Strudel hot-reloads only changed orbits. UI re-renders.
7. The assistant message in the chat shows the executed actions as small pills the user can click to undo individually.

Latency target: <2.5s from voice end → audible change for short commands.

---

## 7. Stack

| Layer | Choice |
|---|---|
| Desktop shell | Tauri 2.0 |
| Frontend language | TypeScript (strict) |
| Frontend framework | React 19 + Vite |
| UI primitives | shadcn/ui + Radix UI + Lucide Icons |
| Animations | Framer Motion |
| State | Zustand |
| Validation | Zod |
| Code editor | CodeMirror 6 |
| Waveform rendering | WaveSurfer.js |
| Audio engine | Strudel (`@strudel/core`, `@strudel/web`, `@strudel/sampler`, `@strudel/midi`) |
| Backend language | Rust |
| LLM | Anthropic Claude (HTTP from Rust) — BYOK |
| Voice → text | whisper-rs (local) |
| Audio → MIDI | Basic Pitch (ONNX via ort) |
| Sample embeddings | LAION-CLAP (ONNX via ort) |
| MIDI | midir (Rust) |
| Local DB | SQLite + sqlite-vec |
| Packaging | Tauri Bundler (.dmg, signed + notarized) |

---

## 8. UI design

### 8.1 Workspace layout (Ableton-style, locked)

Single-window layout, three primary zones plus a top bar:

```
┌────────────────────────────────────────────────────┬────────────────────┐
│ AURA  · key/tempo · ▶  · Arrange|Synth|Code ▾    │  Session (chat)    │
├────────────────────────────────────────────────────┤                    │
│ Ruler                                              │                    │
│ Track lanes + clips                                │                    │
│  · Drums · Bass · Keys · Synth A · Vox             │                    │
│                                                    │                    │
├────────────────────────────────────────────────────┤                    │
│ Mixer strip (pan, vol, sends, meters, mute/solo)   │                    │
│ │ Inspector (tabs: Synth · FX · Clip · Notes)     │                    │
└────────────────────────────────────────────────────┤                    │
                                                     │ Capture pill 🎙    │
                                                     │ Composer (chat)    │
                                                     └────────────────────┘
```

- **Top bar**: logo, session key/tempo/timesig, transport, mode tabs (Arrange / Synth / Code), undo/redo, export, settings.
- **Stage**: ruler + track lanes (left column 200px for track headers; right column the clip lane).
- **Inspector**: mixer on the left, contextual right panel (Synth params / FX chain / Clip detail / Notes) based on selection.
- **Right panel**: session chat with action pills, capture pill, composer with text input and mic.

### 8.2 Capture pill

The mic is a persistent pill at the bottom of the right panel. Click-to-arm, click-to-stop (no holding). When armed:
- Red dot pulses
- Live waveform displayed
- Duration ticking
- Spacebar = toggle (when focus not in a text input)

After stop, capture flows through analysis (§5.3) and a new clip appears, animated into place. The session chat shows what was captured and what was inferred ("Captured to Bass · quantized 80% · snapped to Cm").

### 8.3 Synth view (Synth mode)

Switching to Synth mode replaces the stage with a full-screen synth editor for the selected track:
- Oscillator modules with editable waveform displays (SVG paths driven by parameters)
- Filter response curve
- Envelope shapes (ADSR sliders)
- LFO shapes + assignment matrix
- FX rack below

The user can still chat or speak ("more bite in the low mids") and watch the parameters move.

### 8.4 Code view (Code mode)

**Hidden behind a setting in v1**; reachable via the Code tab once enabled. Shows the compiled Strudel source in CodeMirror, synchronized live with the IR. Power users can edit either side. Changes from code re-parse to IR; IR mutations regenerate the code. Decision to surface this prominently is deferred to v1.1 based on beta feedback.

---

## 9. Audio capture pipeline detail

```
Mic input → AudioWorklet ring buffer → captured WAV
   ↓
[Rust] Aubio onset detection → onset[]
[Rust] Voice classifier → kind ∈ { hum, sing, beatbox, pluck }
[Rust] If hum/sing/pluck → Basic Pitch → MIDI notes
[Rust] If beatbox → onset classifier (kick/snare/hat) → drum triggers
[Rust] Tempo align: cross-correlate to session BPM
[Rust] Key snap: bias note pitches toward session scale
   ↓
ClipIR { source, notes, meta: { quantize, keySnap } }
   ↓
Insert into IR · re-render UI · hot-reload Strudel orbit
```

Heuristics for routing the new clip:
- Beatbox → Drums track (existing) or new Drums track
- Hum in low range (E1–E3) → Bass
- Hum in mid range (E3–C5) → first available Synth track, or new Synth
- Sustained sung note → Keys (Rhodes default)

User can override the inferred routing in the post-capture confirmation toast.

---

## 10. LLM tool surface

Tools the agent can call (Zod-typed, validated). Names final-ish:

| Tool | Purpose |
|---|---|
| `setTempo(bpm)` | Change session tempo |
| `setKey(root, mode)` | Set/lock key |
| `addTrack(kind, name?)` | Create a new track |
| `removeTrack(id)` | Delete a track |
| `setTrackInstrument(trackId, instrument)` | Swap synth/sampler patch |
| `addClip(trackId, clip)` | Insert a clip at a bar |
| `editClipPattern(clipId, mini)` | Change Strudel mini-notation |
| `editClipNotes(clipId, notes)` | Edit MIDI directly |
| `quantizeClip(clipId, strength)` | Re-quantize (0..1) |
| `keySnapClip(clipId, strength)` | Re-snap to scale |
| `setMixer(trackId, partial)` | Volume, pan, mute, solo |
| `setSend(trackId, returnId, amount)` | Adjust send level |
| `addFx(trackId, fxType, params?)` | Append FX |
| `setFxParam(fxId, param, value)` | Tweak FX |
| `removeFx(fxId)` | Remove FX |
| `findSample(query, k)` | RAG over indexed samples; returns options |
| `applySpv(target, phrase, context)` | Apply a Semantic Production Vocabulary entry |
| `generateChords(trackId, bars, style)` | Generate chord MIDI (allowed generation) |
| `generateBass(trackId, bars, style, root?)` | Generate bass MIDI (allowed generation) |
| `bounceTrack(trackId)` | Render track to audio (for stem-based remix moves) |

Prohibited: any tool that generates a full song. All generation is part-level, attached to a single track, user-initiated.

---

## 11. Sample library

- On first run, user picks folders to index (defaults: `~/Music/Samples`, common Splice download paths).
- Background scanner walks the folders, computes:
  - WAV/MP3/AIFF metadata
  - BPM (via aubio), key (via essentia or madmom port)
  - CLAP embedding (LAION-CLAP via ort)
  - File hash for dedupe
- Stored in SQLite + sqlite-vec for fast similarity queries.
- The agent calls `findSample(query)` which combines text search + CLAP similarity.
- Optional Freesound integration (BYOK): the agent can also search Freesound's API; downloaded samples land in a managed folder and join the index.
- **Splice**: no API integration. Aura indexes whatever the user's Splice Bridge has already downloaded to disk. Legal and clean.

---

## 12. Synth & effect engine

### 12.1 Synth engines

All implemented as Strudel custom synthdefs with explicit parameter schemas. **v1 ships subtractive and drumKit only.** FM and pitched sampler engines are v1.1.

- **subtractive** (v1) — 2 osc, multi-mode filter (LP/HP/BP/notch), 2 ADSR, 2 LFOs, FX section
- **drumKit** (v1) — 16-pad sampler with swappable kits
- **fm** (v1.1) — 4 op, ratio + level + envelope per op, simple algorithm grid
- **sampler** (v1.1) — pitch-tracked sample playback, loop points

### 12.2 FX engine

Each FX is a Strudel/Web Audio module with a Zod-typed param schema:

- `eq` — 4-band parametric
- `comp` — threshold, ratio, attack, release, knee
- `saturate` — drive, character (tape/tube/transistor), mix
- `reverb` — convolution + algorithmic; size, decay, damp, wet
- `delay` — time (sync or ms), feedback, mix, filtering
- `filter` — LP/HP/BP with cutoff + resonance
- `distort` — soft clip, hard clip, bitcrush
- `chorus` — rate, depth, mix
- `pitch` — semitones, cents
- `transient` — attack, sustain shaping
- `spread` — stereo width, Haas, mid-side

Chain order is user-controllable. Each FX has an on/off toggle (visible green light in the rack).

---

## 13. Licensing & business model

### Software licensing
- Strudel core is AGPL-3. Aura packages it as the engine layer.
- Aura's strategy: **open-core**. The engine layer (Strudel + our IR transpiler + base synth/FX) is open source. The proprietary value sits in:
  - Semantic Production Vocabulary (curated content)
  - LLM agent + tool surface
  - Cloud features (sync, sharing — v2)
  - The desktop product itself

### Pricing
- **BYOK Claude key for free tier** — user supplies their own Anthropic key. Aura charges nothing on inference.
- **Aura subscription** — $15–25/month — unlocks managed LLM (no key needed), cloud sample storage, premium sample packs, future plugin host. Tiered or single-tier TBD.
- **One-time purchase option** — $149 — base app forever with BYOK, no cloud features.
- Final pricing decided after beta feedback.

### Sample/preset licensing
- Bundled drum kits and presets: commissioned or licensed from creators, royalty-free for user output.
- User's own folders (incl. Splice downloads): user's existing license; Aura just indexes.
- Freesound: respects per-sample CC licenses; Aura surfaces the license badge on each result.

---

## 14. Risks & open questions

| Risk | Mitigation |
|---|---|
| Strudel AGPL forces source disclosure | Open-core; engine layer is OSS, agent/SPV/cloud are not derivative works |
| Audio thread glitches under LLM call pressure | All LLM/network work runs in Rust backend or off-main; audio thread stays clean |
| Basic Pitch quality on humming | Test early; fall back to CREPE for monophonic; expose quantize strength to user |
| Whisper latency on long captures | Stream chunked transcription; tolerate 200–500ms post-capture wait |
| Semantic Production Vocabulary maintenance burden | Treat as a data product; versioned JSON; community contributions in v2 |
| Bundle of Strudel + ONNX models exceeds 200MB | OK for desktop; download largest models on first launch |

Open questions deferred to implementation planning:
- Specific Rust crate for sqlite-vec
- Whether to ship one or multiple Whisper model sizes
- Whether to expose code mode in v1 launch or hold for v1.1
- Default key/tempo for new projects
- How to handle very long recordings (>2 min) in the capture pipeline

---

## 15. MVP scope & success criteria

### In scope for v1
- Tauri Mac app, code-signed and notarized
- The four must-haves: capture, text→synth/FX, sample library, DAW UI
- Subtractive + drum-kit engines (FM and sampler can be v1.1)
- 8–12 SPV mappings shipped (we keep expanding post-launch)
- Project save/load (`.aura` file = the IR JSON + audio refs)
- WAV stem export + MIDI export

### Out of scope for v1 (planned for v1.1+)
- AU/VST3 plugin hosting
- FM and pitched sampler engines
- Cloud sync
- Code mode prominence (hidden behind a setting in v1; surfacing decision in v1.1)
- Mobile companion
- Cross-platform (Windows/Linux)

### Success criteria
The MVP succeeds if a target user (intermediate bedroom producer) can, in a single 30-minute session, produce an 8-bar loop using only voice/click input that:
1. They could not have produced as quickly in their existing DAW
2. Sounds genuinely musical (no obvious AI tells)
3. They can take to their existing DAW (via WAV+MIDI export) to finish

Soft signals: voice/chat interactions feel natural, captured parts are recognizable as what the user intended, FX changes match what was asked for.

### Timeline (rough, solo dev)
- Spike (1 week): Tauri + Strudel + one Claude tool call ends-to-end
- Phase 1 MVP (6–8 weeks): all four must-haves, no plugin hosting
- Closed beta (2 weeks): ~10 producers
- Iterate (4 weeks): SPV expansion, UX polish based on beta
- Public v1 launch: ~3 months total

---

## 16. Open items for the implementation plan

Things that the writing-plans skill should expand into ordered tasks:

1. Tauri project scaffolding + signing + auto-update
2. IR schema definition + Zod + round-trip transpiler to/from Strudel source
3. SPV format + seed entries
4. Strudel embedding + orbit-per-track setup
5. Subtractive + drum-kit synth engines
6. FX modules (one per type)
7. DAW UI: top bar, ruler, tracks, mixer, inspector tabs, FX rack
8. Capture pipeline (mic UI, Aubio, Basic Pitch, voice classifier, routing)
9. Sample indexer + CLAP embeddings + sqlite-vec
10. LLM agent loop (Rust HTTP, prompt cache, tool validation, retry)
11. Project save/load (.aura format)
12. Export pipelines (WAV stems, MIDI)
13. Settings + BYOK key management
14. Packaging, signing, notarization, distribution

---

*End of spec.*
