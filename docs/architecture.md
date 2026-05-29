# Architecture

Aura is a Tauri + React + TypeScript desktop application that drives **Ableton Live 12** via **OSC** and a custom **Max for Live** device (`Aura.amxd`). A long-running Anthropic agent — a tool-use loop over Claude's Messages API — reasons about production tasks, calls tools, executes OSC commands against Live, and verifies state via probe-file roundtrips. There is no in-app audio engine; Live owns the audio, Aura owns the conversation, the knowledge, and the gestures.

This document is the implementation view. For the user-facing product intent see [[../README.md]]; for the original (pre-pivot) design see [[superpowers/specs/2026-05-15-aura-design.md]] — note that the IR/Strudel architecture described there has been replaced by the Ableton-companion model documented here.

## One-paragraph orientation

You boot Aura, drop `Aura.amxd` on a track in Ableton, type or speak a production instruction ("make the kick punchier and pull the snare back a few ms"), and the agent: (1) classifies intent against the SPV + knowledge corpus, (2) emits a sequence of OSC messages to the Max device, (3) the device uses LiveAPI / LOM to apply the change, (4) the agent reads back state via a probe file the device writes after each operation, and (5) records the entire turn — context, scored sample fits, OSC payloads, results — in a chat trace for the Session Log UI. Aura is not a DAW. It is a copilot that already knows how Live works.

## Top-level data flow

```
┌─────────────────────────────────────────────────────────────────┐
│ React UI (assistant-ui)                                         │
│   AuraRuntime / AuraChat → user turn                            │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│ src/agent/chat.ts — multi-turn Anthropic tool-use loop          │
│   • Context derivation (genre/tempo/key/feel) per turn          │
│   • Tool dispatch: 73 tools defined in src/ableton/tools.ts     │
│   • Auto-RAG: pull knowledge_fts hits into the system message   │
│   • Trace: persist compat-data + OSC payloads to chat_traces    │
└────┬───────────────────────┬───────────────────────┬────────────┘
     │                       │                       │
     │ invoke (Tauri IPC)    │ invoke                │ invoke
     ▼                       ▼                       ▼
┌─────────────────┐  ┌────────────────────┐  ┌──────────────────┐
│ commands/llm.rs │  │ commands/library.rs│  │ commands/osc.rs  │
│ Anthropic       │  │ SQLite + sqlite-vec│  │ UDP → 127.0.0.1  │
│ Messages API    │  │ + CLAP embeddings  │  │ :8765 /aura/...  │
└─────────────────┘  └────────────────────┘  └────────┬─────────┘
                                                     │
                                                     ▼
                                            ┌──────────────────┐
                                            │ Aura.amxd        │
                                            │ Max for Live     │
                                            │ V8 + live-api-   │
                                            │ helper.js → LOM  │
                                            └────────┬─────────┘
                                                     │
                                                     ▼
                                            ┌──────────────────┐
                                            │ Ableton Live 12  │
                                            │ tempo, clips,    │
                                            │ devices, mixer   │
                                            └──────────────────┘
```

After every OSC operation the Max device writes a **probe file** to a known disk path. Rust reads that file (`commands/probe.rs`) and returns the post-mutation state, so the agent's next turn sees ground truth, not an optimistic guess.

## Process layout

### Renderer (React)

- **React 19** + Vite + TypeScript (strict; no `any`).
- **Tailwind** + Radix UI primitives.
- **assistant-ui** for the chat surface — `AuraChat.tsx` is the assistant-ui Thread, `AuraRuntime.tsx` is the runtime adapter that bridges to `chat.ts`.
- **Zustand** for persisted settings.
- **Zod** for IPC-shape validation in `src/lib/bridge.ts`.

Renderer code lives entirely under `src/`. It does **not** make any HTTP requests directly — every network or disk operation crosses Tauri IPC into Rust.

### Tauri commands (Rust)

`src-tauri/src/commands/` — 40 registered commands grouped by concern:

| Module | What it owns |
|---|---|
| `llm.rs` | Anthropic Messages API, prompt caching of system + tool defs |
| `osc.rs` | UDP send to the Max device. Allowlisted host + port + `/aura/` prefix (see [[security/csp.md]] and findings G1/G2). |
| `library.rs` | Sample indexing (walkdir + Symphonia decode), CLAP audio embeddings, BPM/key estimation, hybrid search over SQLite + sqlite-vec |
| `knowledge.rs` | FTS5 index over the 600+ knowledge files; `searchKnowledge` tool and the auto-RAG path used by `chat.ts` |
| `presets.rs` | Indexes Live `.adv` / `.adg` device presets; FTS-searchable from the agent |
| `freesound.rs` | BYOK Freesound API client |
| `splice.rs` | Anonymous GraphQL search against `surfaces-graphql.splice.com` |
| `session_refs.rs` | Per-project reference tracks the agent can pin |
| `chat_traces.rs` | Persists every turn (messages + tool calls + compat data) to SQLite for Session Log |
| `install_amxd.rs` | First-launch installer for `Aura.amxd` (+ sibling V8 scripts) into the user's Max for Live folder (`Audio Effects/Max Audio Effect/`) |
| `max_log.rs` | Reads/clears the Max device's debug log (`read_max_log` / `clear_max_log`) for the Max Log panel |
| `discovery.rs` | Locates Ableton Live + the user's library path |
| `sample_watcher.rs` | Filesystem watcher; reindexes on Splice downloads |
| `capture.rs` | Onset detection + voice-kind classifier (still wired but unused in the companion flow — Whisper-based `transcribe.rs` is the live capture path) |
| `transcribe.rs` | whisper-rs voice → text |
| `probe.rs` | Reads probe files written by the Max device for state-readback |
| `keychain.rs` | Anthropic key in macOS Keychain via `keyring` |
| `project.rs` | Lightweight per-project metadata (NOT the pre-pivot IR save/load — those wrappers were removed) |

### Max for Live device (V8 + live-api-helper.js)

`max-device/Aura.amxd` is a Max patch that:

1. Receives OSC on UDP `127.0.0.1:8765` (matches `osc.rs`'s `ALLOWED_PORT`).
2. Dispatches `/aura/<verb>` addresses to a V8 script (`aura-dispatch.js`) that wraps Ableton's LiveAPI (the **Live Object Model**) via `live-api-helper.js`.
3. Writes a probe file after every operation so Rust can read back authoritative state.

The device upstream (under `max-device/upstream/`, a vendored Producer Pal helper layer) provides the LiveAPI utilities. Aura's own dispatch script + the bundled `Aura.amxd` are in `max-device/`.

### Storage (SQLite, bundled via rusqlite)

Single database file in `app_data_dir`. Schema lives in `src-tauri/src/storage/db.rs`. Tables:

| Table | Purpose |
|---|---|
| `samples` | metadata + path + hash for every indexed file |
| `sample_vec` | sqlite-vec rowstore of CLAP embeddings keyed by sample id |
| `knowledge_meta` + `knowledge_fts` | the 600+ knowledge markdown files, frontmatter + FTS5 |
| `live_presets` + `live_preset_fts` | indexed `.adv` / `.adg` device presets |
| `session_references` | per-project reference tracks the agent can pin |
| `chat_traces` | every assistant turn — messages, tool calls, OSC payloads, plus the new `compat_data` JSON column for compatibility-mesh telemetry |

## Compatibility mesh v1

Shipped May 2026 (commits `1589baf`, `8d20c39`, `9d94a2a`, `b87ecd1`, `a0836da`, `2375224`). Plan: [[superpowers/plans/2026-05-18-aura-compatibility-mesh-v1.md]].

The agent constructs a **SessionContext** before every turn:

- `tempo`, `key`, `mode` (read live from Ableton via the Max probe)
- detected `genre` (heuristic; from track names + reference matches)
- per-track `role` and `feel` tags
- the project's pinned references in `session_references`

Then per-axis scoring kicks in. `scoreSampleFit(sample, ctx)` produces a 0–1 fit number per candidate, combining:

- **Tempo distance** with halving/doubling tolerance (`src/agent/tempo-math.ts`).
- **Camelot wheel** key compatibility (`src/agent/camelot.ts`).
- **Genre graph proximity** (`src/agent/genre-graph.ts`) — a hand-curated adjacency over the 172 genre knowledge files.
- **Break-flag** per axis: a tool call may explicitly accept incompatibility for a chosen axis ("I know it's the wrong key — pick the one that grooves"). Recorded in the trace.

Everything is persisted to `chat_traces.compat_data` so the Session Log UI can replay decisions.

## Knowledge corpus + auto-RAG

`knowledge/` holds 600+ markdown files across ~40 categories (sound-design, mixing, mastering, arrangement, genre files, etc.) — full index in [[../knowledge/README.md]].

Two access paths:

1. **`searchKnowledge` tool** — explicit FTS5 query from the agent.
2. **Auto-RAG** — `chat.ts` runs a turn-local query against `knowledge_fts` before each Anthropic call, then injects the top-N hits into the system message under a `<context>` block. This grounds the agent without forcing it to spend a turn on retrieval.

The genre slice (`knowledge/genres/*.md`, 172 files) is also loaded into the renderer at startup via `import.meta.glob`, because `genre-graph.ts` and `context-derive.ts` need synchronous access. (Bundle-size note: see deep-audit finding H1 — there's an open follow-up to switch to lazy loading.)

## Splice integration

`commands/splice.rs` queries Splice's unauthenticated GraphQL endpoint (`https://surfaces-graphql.splice.com/graphql`) for `splice_search`. Independently, `sample_watcher.rs` watches `~/Library/Caches/SpliceAbletonLive` so anything the user actually downloads through the Splice Ableton plugin gets indexed into `samples` + `sample_vec` immediately.

Net effect: the agent can search Splice's catalog and recommend a download, then once the user pulls the file in Live, the next turn already has it in the local index with embeddings + key + BPM.

## Observability

Every assistant turn writes a row to `chat_traces`:

```text
id, ts, role, content_json, tool_calls_json, compat_data_json
```

The **Session Log** UI (`src/ui/SessionLog.tsx`) reads this table and renders a flattened timeline with collapsible tool calls, per-axis compatibility verdicts, and OSC payloads. This is the single source of truth for "why did the agent do that" debugging — there is no separate telemetry vendor.

A vendor-neutral telemetry adapter (`src/lib/telemetry.ts`) is wired for crash reporting but defaults to `NoopAdapter`; opt-in only.

## File-tree (where things live)

```
aura/
├── src/                              # Renderer
│   ├── agent/                        # Tool-use loop, context, scoring
│   │   ├── chat.ts                   # The main multi-turn loop
│   │   ├── context-derive.ts         # SessionContext builder
│   │   ├── context.ts                # Context types
│   │   ├── score.ts                  # scoreSampleFit
│   │   ├── camelot.ts                # Key-compat math
│   │   ├── tempo-math.ts             # Tempo-compat math
│   │   ├── genre-graph.ts            # Genre adjacency
│   │   ├── action-stack.ts           # Per-call undo stack
│   │   ├── trace.ts                  # chat_traces write helpers
│   │   └── patterns/                 # Per-pattern unit tests
│   ├── ableton/                      # Tools + OSC + device mapping
│   │   ├── tools.ts                  # 73 tool definitions + applyToolCall
│   │   ├── osc.ts                    # Typed wrapper around osc_send
│   │   ├── device-params.ts          # Device-param parameter maps
│   │   ├── spv-mapping.ts            # SPV word → OSC sequences
│   │   └── install.ts                # First-launch device install
│   ├── spv/                          # Semantic Production Vocabulary
│   ├── ui/                           # React components (PascalCase)
│   ├── lib/                          # bridge.ts + telemetry.ts + utils
│   └── state/                        # Zustand stores
├── src-tauri/
│   ├── src/
│   │   ├── commands/                 # 18 modules, 40 commands
│   │   ├── dsp/                      # Onset, analysis, basic-pitch, clap
│   │   ├── storage/db.rs             # SQLite schema + migrations
│   │   ├── error.rs                  # AuraResult<T> / AuraError
│   │   └── lib.rs                    # invoke_handler registration
│   ├── Cargo.toml                    # dev-tools feature gates devtools
│   └── tauri.conf.json               # CSP set; see docs/security/csp.md
├── max-device/                       # Aura.amxd + dispatch.js + upstream
├── knowledge/                        # 600+ markdown files, FTS-indexed
├── docs/
│   ├── architecture.md               # THIS FILE
│   ├── README.md                     # Navigation index
│   ├── security/csp.md               # CSP rationale
│   ├── roadmap.md                    # Sprint plans
│   ├── research/                     # Design notes
│   ├── debug/                        # Audit + cleanup logs
│   └── superpowers/                  # Plans + specs
├── tests/                            # Vitest suites mirroring src/
└── scripts/                          # Research + build scripts
```

## What's intentionally not here

- **No in-app audio engine.** Live owns audio. Aura speaks to Live; it never produces sound itself.
- **No project I/O.** The pre-pivot `.aura` save/load flow is gone. Project state lives in the user's `.als` file; per-project Aura metadata (references, traces) is keyed by `.als` path in our SQLite.
- **No code-mode parity.** The Strudel-style code mode from the pre-pivot design is retired with the IR.
- **No cloud anything.** BYOK Anthropic (and BYOK Freesound). Splice search is anonymous and rate-limited indirectly via LLM turn rate. Everything else is local.

## Related docs

- [[research/musical-compatibility-layer.md]] — design notes for the compatibility mesh.
- [[security/csp.md]] — CSP + devtools-gating rationale.
- [[debug/deep-audit-2026-05-20.md]] — most recent full audit.
- [[debug/cleanup-pass-2026-05-20.md]] — repo hygiene log.
- [[roadmap.md]] — sprint plans.
- [[../knowledge/README.md]] — knowledge corpus category index.
