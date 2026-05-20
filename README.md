# Aura

Hum it. Beatbox it. Describe it. Done.

Aura is a Mac-only desktop music production app for intermediate bedroom producers. You capture musical ideas with your voice (humming, singing, beatboxing) and direct sound design, mixing, and FX with natural language. The differentiator is a **Semantic Production Vocabulary** that maps musician words ("warm," "punchy," "wide," "grit") to specific DSP actions — so behavior is predictable and auditable instead of model-roulette.

Aura is not a song generator. The user is always the author; the AI is the engineer.

## Status

**Early development.** v1 is Mac-only (Apple Silicon). All seven planned subsystems have landed on `master`; the project boots, tests pass, and the agent loop is wired end-to-end. Several runtime assets (Basic Pitch model, CLAP model, drum kit WAVs) are not yet bundled — see [Required assets](#required-assets).

- TypeScript / Vitest: **69 tests passing** across 15 files (`npm run test`).
- Rust / Cargo: **8 tests passing** (`cargo test` in `src-tauri/`).
- Code-signing and notarization config is in place; the manual release step is gated on the user's Apple Developer cert and updater keypair (see [`docs/setup.md`](docs/setup.md)).

## Quick start

```bash
git clone <your-fork> aura
cd aura
npm install
(cd src-tauri && cargo build)
npm run dev
```

On first launch you'll be walked through a 3-step onboarding flow including the Anthropic API key. The key is stored in the macOS Keychain (`service=aura`, `account=anthropic`) via a Rust bridge, with a localStorage fallback if Keychain access is unavailable. Bring-your-own-key (BYOK): Aura does not proxy inference.

For the full first-time setup including optional model downloads and drum-kit attribution, see [`docs/setup.md`](docs/setup.md).

## What it does today

Subsystems that are wired end-to-end on `master`:

- **Foundation** — Tauri 2.0 + React 19 + Vite + TypeScript (strict). Tailwind, shadcn primitives, Framer Motion, Zustand store, Zod validation.
- **Capture** — mic recorder → Aubio-style onset detection → voice-kind classification (hum / sing / beatbox / unknown) → Basic Pitch transcription (when the ONNX model is installed) → quantize + key-snap → routed clip insertion. Beatbox path produces drum trigger patterns even without the pitch model.
- **Synth / FX** — Strudel-based engine with one orbit per track. v1 ships the `subtractive` engine and a `drumKit` sampler. Eleven FX types (`eq`, `comp`, `saturate`, `reverb`, `delay`, `filter`, `distort`, `chorus`, `pitch`, `transient`, `spread`) with Zod-typed params and an on/off toggle per slot.
- **Sample library** — SQLite + sqlite-vec backend, Symphonia-based decode, BPM/key estimation, file-hash dedupe. CLAP embeddings are stubbed (soft-fail); filename LIKE search works today.
- **Agent / SPV** — multi-turn Anthropic loop in Rust with prompt caching of the SPV + IR schema. 21 SPV entries seeded. Tool calls are Zod-validated against the IR before applying; an action stack renders as undo pills in chat.
- **Project I/O** — `.aura` files (IR JSON + audio refs), MIDI export. WAV stem export is wired but currently inert — the installed `@strudel/core@1.2.6` does not expose an offline renderer (see [`docs/research/scaffolding-notes.md`](docs/research/scaffolding-notes.md)).
- **Polish** — persisted settings store, Keychain bridge, Settings modal, 3-step onboarding wizard, top-level error boundary, auto-updater check-on-launch, macOS code-signing + notarization scripts, GitHub Actions CI + release workflow.

## Required assets

A few files are too large or too license-sensitive to bundle in the repo. Aura degrades gracefully when they are missing, but full functionality requires:

- **`src-tauri/resources/models/basic-pitch.onnx`** — Spotify Basic Pitch (MIT). Without it, capture still works but melodic transcription returns `notes: []`.
- **`src-tauri/resources/models/clap-audio.onnx`** — LAION-CLAP audio encoder. Without it, sample search falls back to filename matching.
- **`public/assets/909/*.wav` and `public/assets/808/*.wav`** — `bd.wav`, `sd.wav`, `hh.wav`, `oh.wav`, `cp.wav`. Without them the drum kit loads silently.

Step-by-step download instructions live in [`docs/setup.md`](docs/setup.md). Historical context on why these are stubbed is in [`docs/research/scaffolding-notes.md`](docs/research/scaffolding-notes.md).

## Architecture at a glance

Aura runs as a Tauri 2.0 app: a Rust main process (file I/O, Anthropic HTTP, ONNX inference, sample DB) communicates over IPC with a WKWebView renderer (React UI, Strudel audio engine, IR store). The single source of truth is the **IR** — a Zod-validated JSON tree describing the session. Every user action (UI click, chat message, voice capture) produces an IR mutation, which compiles down to Strudel source the engine hot-reloads.

For the full process model, data flow, capture pipeline, agent loop, and design rationale, see [`docs/architecture.md`](docs/architecture.md).

## Tech stack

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
| Audio engine | Strudel (`@strudel/core`, `@strudel/web`, `@strudel/mini`) |
| Backend language | Rust |
| LLM | Anthropic Claude (HTTP from Rust) — BYOK |
| Voice → text | whisper-rs (local) |
| Audio → MIDI | Basic Pitch (ONNX via `ort`) |
| Sample embeddings | LAION-CLAP (ONNX via `ort`) |
| MIDI | midir (Rust) |
| Local DB | SQLite + sqlite-vec |
| Packaging | Tauri Bundler (.dmg, signed + notarized) |

## Repo layout

```
aura/
├── src/                       # Renderer (React + Strudel)
│   ├── agent/                 # LLM chat + action stack
│   ├── audio/                 # Capture, encode, MIDI, render, routing
│   ├── engine/                # Strudel wrapper, synths, fx
│   ├── ir/                    # IR schema, store, tools, transpile
│   ├── spv/                   # Semantic Production Vocabulary data + types
│   ├── state/                 # Persisted settings store
│   ├── lib/                   # IPC bridge typings
│   └── ui/                    # TopBar, Stage, Mixer, Inspector, Chat, etc.
├── src-tauri/                 # Rust backend
│   ├── src/
│   │   ├── commands/          # Tauri IPC handlers (llm, library, capture, …)
│   │   ├── dsp/               # Onset, analysis, basic-pitch, clap
│   │   └── storage/           # SQLite schema + queries
│   └── resources/models/      # ONNX models (user-installed)
├── tests/                     # Vitest suites mirroring src/ layout
├── docs/
│   ├── architecture.md        # System design
│   ├── setup.md               # First-time setup walkthrough
│   ├── roadmap.md             # v1 / v1.1 / v2 plans
│   ├── research/              # Scaffolding deviations, design notes
│   └── superpowers/specs/     # Original design spec
├── scripts/                   # build-release.sh, etc.
└── public/assets/             # Drum kit WAVs (user-installed)
```

## License

Aura's own code is MIT (see [`LICENSE`](LICENSE)). The Strudel audio engine that Aura embeds is AGPL-3 — Aura takes an **open-core** approach: the engine + IR transpiler + base synths/FX are open source; the Semantic Production Vocabulary, agent tooling, and future cloud features are not derivative works. See [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md) for the full attribution list.

## Acknowledgements

- **[Strudel](https://strudel.cc/)** — the live-coding pattern + audio engine that does the heavy lifting under the hood.
- **[Spotify Basic Pitch](https://github.com/spotify/basic-pitch)** — polyphonic audio-to-MIDI transcription (MIT).
- **[LAION-CLAP](https://github.com/LAION-AI/CLAP)** — contrastive audio/text embeddings for semantic sample search.
- **[shadcn/ui](https://ui.shadcn.com/)** + **[Radix UI](https://www.radix-ui.com/)** — UI primitives.
- **[Tauri](https://tauri.app/)** — desktop shell.

## Roadmap

See [`docs/roadmap.md`](docs/roadmap.md) for what's shipping in v1, what's deferred to v1.1+, and the longer-term commercial direction.

## Docs

[`docs/README.md`](docs/README.md) is the full navigation index — architecture, setup, research notes, debug logs, implementation plans, and design specs. The producer-vocabulary knowledge corpus that grounds the agent lives under [`knowledge/`](knowledge/README.md).
