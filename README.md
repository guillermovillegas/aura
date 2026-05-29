# Aura

A copilot for Ableton Live 12 that already knows how production works.

Aura is a Mac-only desktop application that drives Ableton Live 12 via OSC and a Max for Live device (`Aura.amxd`). You type or speak a production instruction — "make the kick punchier, pull the snare back a few ms, find me a darker bass loop in the right key" — and the agent uses live state from Live, a 600+ file knowledge corpus, and your indexed sample library (including Splice downloads) to do it. Aura does not produce sound: Live owns audio, Aura owns the conversation, the knowledge, and the gestures.

Aura is not a song generator. The user is always the author; the AI is the engineer.

## Status

**Active development.** Aura runs end-to-end on `master`: the Tauri shell boots, the Max device installs into Live, the agent loop is wired against Anthropic, OSC round-trips work, and the compatibility mesh (tempo + Camelot key + genre graph + per-project references) is shipping in every turn.

- TypeScript / Vitest: **400 tests passing across 24 files** (`npm test`).
- Rust / Cargo: **60 tests passing** (1 ignored) across 18 modules (`cargo test --lib` in `src-tauri/`).
- macOS code-signing + notarization config is in place; release is gated on the user's Apple Developer cert + Tauri updater keypair (see [`docs/setup.md`](docs/setup.md)).

## Quick start

```bash
git clone <your-fork> aura
cd aura
npm install
npm run dev          # passes --features dev-tools through to `tauri dev`
```

On first launch the onboarding flow walks you through:

1. **Anthropic API key.** Stored in the macOS Keychain (`service=aura`, `account=anthropic`) via a Rust bridge; localStorage fallback if Keychain is unavailable. BYOK — Aura never proxies inference.
2. **Ableton + Max for Live discovery.** Aura locates your install and offers to copy `Aura.amxd` into `~/Music/Ableton/User Library/Presets/Audio Effects/Max Audio Effect/` (Aura is a Max **Audio** Effect — drop it on any track).
3. **Sample library path.** Optional: point Aura at your samples folder and it'll index files (BPM + key + CLAP embeddings where the model is available) into a local SQLite + sqlite-vec store.

Then drop `Aura.amxd` on any track in a live Ableton session and talk to the chat.

## What it does today

- **Direct Live control via OSC.** The agent emits `/aura/<verb>` OSC messages to the Max device, which calls into the Live Object Model. Tempo, key, clip play/stop, device parameter writes, track add/route — 73 tools registered. Every operation writes a probe file so the agent reads back authoritative state on the next turn.
- **Composition & harmony.** Voice-led chord progressions (`writeChordProgression` — 12 named progressions with 7ths/9ths, close/open voicings), a cross-track-aware composer (drums/bass/pad/chord-aware lead negotiated in one pass, with genre swing + metric velocity accents), 31 markdown-driven production recipes (`applyProductionRecipe`), and a 76-word Semantic Production Vocabulary (`applySpv`) that maps vibe descriptors to Live stock-device chains.
- **Compatibility mesh.** Before every reply the agent builds a `SessionContext` (tempo, key, detected genre, per-track role + feel, pinned references) and scores candidate samples on four axes (tempo distance with halving/doubling tolerance, Camelot wheel key match, genre-graph proximity, per-axis break-flag). All recorded in the Session Log.
- **Knowledge corpus + auto-RAG.** 600+ markdown files across ~40 categories (sound design, mixing, arrangement, mastering, genres, vocal tracking…) indexed via SQLite FTS5. The agent auto-injects relevant snippets into every turn and can do explicit lookups via the `searchKnowledge` tool.
- **Sample library.** Walkdir + Symphonia decode → BPM, key, file-hash dedupe. The `findSample` tool today is filename `LIKE` against SQLite. CLAP audio embeddings are written into a `sqlite-vec` table when the model is present, but a text-encoder query path (search by description) is still on the roadmap.
- **Splice integration.** Anonymous GraphQL search against `surfaces-graphql.splice.com` for catalog discovery, plus a filesystem watcher on `~/Library/Caches/SpliceAbletonLive` so new downloads from the Splice Ableton plugin show up in the local index within seconds.
- **Freesound integration.** BYOK API client for licensed sample search.
- **Session log.** Every turn — messages, tool calls, OSC payloads, compatibility verdicts — is persisted to a `chat_traces` SQLite table and surfaced in the Settings → Session Log UI. Single source of truth for "why did the agent do that."

For the full architecture see [`docs/architecture.md`](docs/architecture.md).

## Required assets

A few files are too large or too license-sensitive to vendor:

- **`src-tauri/resources/models/clap-audio.onnx`** — LAION-CLAP audio encoder. Without it, sample search falls back to filename + metadata matching.
- **`src-tauri/resources/models/basic-pitch.onnx`** — Spotify Basic Pitch. Kept around for an optional capture path; not on the critical path for the companion flow.

Step-by-step download instructions live in [`docs/setup.md`](docs/setup.md).

## Tech stack

| Layer | Choice |
|---|---|
| Desktop shell | Tauri 2 (Rust + WKWebView) |
| Frontend | React 19, Vite, TypeScript (strict) |
| UI | Tailwind, Radix UI primitives, assistant-ui chat, Framer Motion |
| State | Zustand (persisted settings) |
| Validation | Zod (every IPC boundary) |
| Live control | OSC (rosc crate) → Max for Live (`Aura.amxd`, V8) → LiveAPI |
| LLM | Anthropic Claude Messages API, BYOK, prompt caching |
| Voice → text | whisper-rs (local) |
| Sample embeddings | LAION-CLAP via `ort` (optional) |
| Local DB | SQLite + sqlite-vec, FTS5 |
| Packaging | Tauri Bundler (`.dmg`, signed + notarized) |

## Repo layout

```
aura/
├── src/                    # Renderer
│   ├── agent/              # Tool-use loop, context, compatibility scoring
│   ├── ableton/            # 73 tool defs + OSC wrapper + device mapping
│   ├── spv/                # Semantic Production Vocabulary data + types
│   ├── ui/                 # React components (AuraChat, SessionLog, …)
│   ├── lib/                # bridge.ts (IPC), telemetry.ts, utils
│   └── state/              # Zustand stores
├── src-tauri/              # Rust backend
│   ├── src/commands/       # 17 modules / 32 Tauri commands
│   ├── src/dsp/            # Onset, CLAP, basic-pitch, analysis
│   └── src/storage/        # SQLite schema + migrations
├── max-device/             # Aura.amxd + dispatch.js + Producer Pal upstream
├── knowledge/              # 600+ markdown files, FTS-indexed
├── docs/                   # See docs/README.md for the navigation index
├── tests/                  # Vitest suites mirroring src/
└── scripts/                # Research + build scripts
```

## License

Aura's own code is MIT (see [`LICENSE`](LICENSE)). Vendored third-party assets — including the Producer Pal helper layer under `max-device/upstream/` — keep their original licenses; see [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md).

## Docs

[`docs/README.md`](docs/README.md) is the full navigation index — architecture, setup, research notes, debug logs, security policy, implementation plans, design specs. The producer-vocabulary knowledge corpus that grounds the agent lives under [`knowledge/`](knowledge/README.md).

## Roadmap

[`docs/roadmap.md`](docs/roadmap.md) for what's shipping next.

## Recent work (May 2026)

- **Compatibility mesh v1** — tempo + Camelot key + genre graph + per-axis break-flag scoring on every turn, persisted to `chat_traces.compat_data`.
- **Knowledge corpus + auto-RAG** — 600+ markdown files indexed in FTS5, hybrid auto-injection per turn plus explicit `searchKnowledge` tool.
- **Splice integration** — anonymous GraphQL search + filesystem watcher on `~/Library/Caches/SpliceAbletonLive` for live reindex.
- **Repo hygiene** — see [`docs/debug/cleanup-pass-2026-05-20.md`](docs/debug/cleanup-pass-2026-05-20.md) (lint/docs/dead-code) and [`docs/debug/deep-audit-2026-05-20.md`](docs/debug/deep-audit-2026-05-20.md) (full audit). Security hardening on `cleanup/repo-hygiene`: OSC host/port/address allowlist, Tauri CSP set, devtools gated to dev builds.

## Acknowledgements

- **[Tauri](https://tauri.app/)** — desktop shell.
- **[Ableton Live](https://www.ableton.com/) + [Max for Live](https://www.ableton.com/en/live/max-for-live/)** — the host Aura speaks to.
- **[Producer Pal](https://github.com/asparagusbeard/producer-pal)** — vendored LiveAPI helper layer (`max-device/upstream/`).
- **[LAION-CLAP](https://github.com/LAION-AI/CLAP)** — contrastive audio/text embeddings for semantic sample search.
- **[Spotify Basic Pitch](https://github.com/spotify/basic-pitch)** — polyphonic audio-to-MIDI (kept for an optional capture path).
- **[shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/)** — UI primitives.
