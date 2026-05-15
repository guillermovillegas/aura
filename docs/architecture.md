# Architecture

This document describes how Aura is put together: the process model, where data lives, how a user gesture turns into audible change, and the rationale behind each major piece. The original design spec is [`docs/superpowers/specs/2026-05-15-aura-design.md`](superpowers/specs/2026-05-15-aura-design.md) — start there for product intent. This doc is the implementation view.

## Process model

Aura is a Tauri 2.0 application: a native Rust process owns the OS-facing concerns (file I/O, network, ONNX inference, the SQLite sample DB, the system Keychain), and a WKWebView renderer owns everything the user sees and hears. The two halves communicate exclusively over Tauri's typed IPC.

```mermaid
flowchart LR
  subgraph Rust["Tauri main process (Rust)"]
    LLM["commands/llm.rs<br/>Anthropic HTTP + prompt cache"]
    LIB["commands/library.rs<br/>SQLite + sqlite-vec"]
    CAP["commands/capture.rs<br/>onset + voice-kind + Basic Pitch"]
    KC["commands/keychain.rs<br/>keyring v3"]
    PROJ["commands/project.rs<br/>.aura save/load"]
    DB[("samples.db<br/>SQLite + vec")]
    LIB --- DB
  end

  subgraph Web["WKWebView renderer (React + Strudel)"]
    UI["ui/* — TopBar, Stage,<br/>Mixer, Inspector, Chat"]
    Store["ir/store.ts<br/>Zustand + Zod"]
    Trans["ir/transpile.ts<br/>IR → Strudel source"]
    Eng["engine/strudel.ts<br/>AudioWorklet + orbits"]
    Agent["agent/chat.ts<br/>multi-turn tool loop"]
  end

  UI -->|mutate| Store
  Store -->|compile| Trans
  Trans -->|hot-reload| Eng
  Agent <-->|tool_use / tool_result| LLM
  Agent -->|validated mutations| Store
  UI -->|capture WAV| CAP
  CAP -->|clip IR| Store
  UI -->|search / index| LIB
  UI -->|save / load| PROJ
  UI -->|set / get key| KC
  LLM -->|HTTPS| Anthropic((Anthropic))
```

**Why this split.** Audio thread health is non-negotiable: any glitch under load and the product feels broken. So all heavy work (LLM HTTP, ONNX inference, disk indexing) lives in Rust where it can be threaded without touching the WebView's main thread. Meanwhile the renderer owns the audio engine itself, because Strudel and Web Audio are JavaScript-only — there is no Rust-side audio output in v1.

## Data flow: idea → sound

Every user gesture flows through the same pipeline. The IR is the only stateful node; everything else is a pure function of it.

```
   user gesture (click | chat | voice)
            │
            ▼
   ┌──────────────────────┐
   │  intent capture      │  (UI handler | agent tool_use | capture pipeline)
   └──────────────────────┘
            │  validated mutation
            ▼
   ┌──────────────────────┐
   │  IR mutation         │  Zod-validated, applied via ir/store.ts
   └──────────────────────┘
            │  on change
            ▼
   ┌──────────────┐  ┌──────────────────────┐
   │ React render │  │ irToStrudel(ir)      │
   │  (UI)        │  │  → engine.evaluate() │
   └──────────────┘  └──────────────────────┘
            │                │
            ▼                ▼
        DAW UI          audible change
```

A few invariants fall out:

- **Single source of truth.** If a piece of state is not in the IR, it does not survive a project reload. Mixer position, FX params, clip notes, instrument patches — all in `ProjectIR`.
- **Optimistic UI.** Mutations are applied locally first; the engine reload is a side-effect of the store changing.
- **Undoable by construction.** The agent's [`action-stack.ts`](../src/agent/action-stack.ts) records every applied tool call, so a chat message that triggered 5 tool calls becomes 5 click-to-undo pills.

## The IR

The Intermediate Representation is defined in [`src/ir/schema.ts`](../src/ir/schema.ts). It is a Zod schema (so every load and every agent mutation is validated) describing tempo, key, time signature, tracks, clips, instrument patches, FX chains, sends, and the master bus.

A condensed view:

```ts
type ProjectIR = {
  version: 1;
  meta: { tempo, key: { root, mode }, timeSig: [num, denom] };
  tracks: TrackIR[];      // each has clips, mixer, fx[]
  returns: ReturnIR[];    // FX return buses
  master: BusIR;
  arrangement: { length };
};
```

Two design choices worth calling out:

- **Discriminated union for instruments** (`engine: 'subtractive' | 'drumKit'` in v1). Swapping a track from a sampler to a synth is type-safe at the boundary, and the IR can grow new engines (`'fm'`, `'sampler'`) without weakening the existing branches.
- **Clip metadata carries provenance.** `meta.sourceTake`, `meta.quantize`, `meta.keySnap` survive serialization, so a "re-quantize this hum" command at any future moment knows where the underlying audio is and what was already applied.

The transpiler ([`src/ir/transpile.ts`](../src/ir/transpile.ts)) compiles IR into Strudel source. The plan called for a full round-trip (code edits re-parse back to IR), and the Code mode UI is gated behind a setting in v1 because that reverse parser is not yet hardened.

## The Semantic Production Vocabulary (SPV)

The SPV ([`src/spv/data.ts`](../src/spv/data.ts), typed in [`src/spv/types.ts`](../src/spv/types.ts)) is a JSON array of `SpvEntry` rows: a musician-facing word, the contexts it applies to, a one-line rationale, and the concrete DSP actions to take.

```ts
{ word: 'punchy', context: ['drums'],
  rationale: 'Transient + tight comp',
  actions: [
    { kind: 'addFx', fxType: 'transient', params: { attack: 0.4, sustain: 1 } },
    { kind: 'addFx', fxType: 'comp', params: { threshold: -14, ratio: 4 } },
  ] }
```

Today there are 21 entries seeded across `warm`, `punchy`, `wide`, `narrow`, `shimmery`, `grit`, `dark`, `bright`, `bounce`, and friends — context-disambiguated where the same word means different things on drums vs. bass vs. vocal.

**Why this is structured data, not prompt engineering.** Three reasons:

1. **Auditability.** "Why did the model do that?" has a literal answer: it executed row N from the SPV.
2. **Versioning.** Adding new vocabulary doesn't require re-tuning a model or re-writing a system prompt — it's a data PR.
3. **Predictability.** The agent's job is reduced to: *given current context (`track.kind`, `target`), find the right SPV row, emit those tool calls*. That's a much smaller surface than "use your good taste."

The SPV is the asset that compounds. v1 ships 21 entries; the v1.1 target is 100+. Every user session is a candidate for new entries.

## Audio engine: Strudel + orbits

Aura embeds [Strudel](https://strudel.cc/) via `@strudel/web`, `@strudel/core`, and `@strudel/mini`. The wrapper lives in [`src/engine/strudel.ts`](../src/engine/strudel.ts). Each Aura track maps to one Strudel **orbit** (an independent audio bus); track-level FX attach to that orbit, return tracks are separate orbits receiving sends.

**Why Strudel.** It already ships:
- A live-coded pattern engine with mini-notation (`"bd sd ~ hh"`),
- An AudioWorklet-based synth/sampler runtime (superdough),
- A clean hot-reload path: emit new source, the running pattern picks it up at the next bar.

**AGPL implications.** Strudel is AGPL-3. Aura takes an **open-core** stance: the engine layer (Strudel embed + IR transpiler + base synths/FX) is open source. The SPV content, agent loop, and any future cloud features sit on top of that boundary as independent works. See [`THIRD_PARTY_LICENSES.md`](../THIRD_PARTY_LICENSES.md).

**Engines in v1.** Only `subtractive` (2 osc, multi-mode filter, 2 ADSR, 2 LFOs, FX bus) and `drumKit` (16-pad sampler with swappable kits). FM and the pitched sampler are v1.1.

**Strudel offline render gotcha.** `@strudel/core@1.2.6` does not export `renderPattern` or `getAudio`. The WAV stem export pipeline is wired but currently throws a clear "Strudel offline renderer unavailable" error from `renderStems`. MIDI export is fully functional. Details in [`docs/research/scaffolding-notes.md`](research/scaffolding-notes.md).

## Capture pipeline

Capture is what makes Aura more than "yet another chat-driven DAW." Single-button: arm → make sound → stop. The renderer holds the mic; analysis happens in Rust.

```
[WebView]  AudioWorklet ring buffer ──▶ captured WAV (encoded in src/audio/encode.ts)
                                              │
                                              ▼ invoke('analyze_capture', { wav })
[Rust]   dsp/onset.rs        — Aubio-style onset detection → onset[]
[Rust]   dsp/analysis.rs     — voice-kind classifier → hum | sing | beatbox | unknown
[Rust]   dsp/basic_pitch.rs  — if hum/sing/pluck and model present → MIDI notes
[Rust]   dsp/analysis.rs     — tempo align + key snap against session
                                              │
                                              ▼ return ClipIR
[WebView] src/audio/capture-flow.ts
            ├─ route to track (hum-low → Bass, hum-mid → Synth, beatbox → Drums)
            ├─ src/audio/quantize.ts + key-snap
            └─ insert into IR via store → engine hot-reload
```

A few details that matter:

- **Graceful degradation.** Basic Pitch is not bundled (the model is >20MB and downloaded separately). The Rust setup logs a warning and stores `Option<BasicPitch>`. When the model is absent, `analyze_capture` still runs onset + voice-kind and returns an empty `notes: []`. Beatbox patterns work end-to-end without it; melodic transcription is the only thing disabled.
- **Quantize + key-snap are reversible.** The strengths are stored on the clip's `meta`, so re-applying with a different value is non-destructive.
- **Routing is heuristic.** Hum range determines the target (E1–E3 → Bass, E3–C5 → Synth, sustained → Keys); the user can override in the post-capture toast.

## Sample library

The sample library is a local-first RAG over the user's disk. Code lives in `src-tauri/src/commands/library.rs` (indexing + search) and `src-tauri/src/storage/db.rs` (schema).

```
~/Music/Samples/**
       │
       ▼  walkdir
   src-tauri Symphonia decode (wav/mp3/flac/aiff/aac/mp4 wrappers)
       │
       ├─ BPM (autocorrelation in dsp/analysis.rs)
       ├─ Key (chroma + diatonic match)
       ├─ SHA-256 file hash (dedupe)
       ├─ CLAP audio embedding (optional, soft-fail if model missing)
       │
       ▼
   SQLite (samples)  +  sqlite-vec (sample_vec)
```

- **Two tables.** `samples` holds metadata + hash + path; `sample_vec` is the CLAP embedding row, keyed by sample id. Embeddings are written only when CLAP loaded successfully.
- **Search.** `findSample(query, k)` today is a filename LIKE search; the CLAP-similarity branch activates once the model is dropped at `src-tauri/resources/models/clap-audio.onnx`. Soft-fail means the search never regresses, it just becomes purely lexical without the model.
- **Freesound** is optional and BYOK; downloaded results join the index.

## LLM agent loop

The agent loop is split: orchestration in `src/agent/chat.ts`, the HTTP call in `src-tauri/src/commands/llm.rs`, action recording in `src/agent/action-stack.ts`, and tool-application in `src/ir/tools.ts`.

```mermaid
sequenceDiagram
    participant U as User
    participant UI as Chat (renderer)
    participant LLM as Rust HTTP client
    participant API as Anthropic
    participant IR as IR store

    U->>UI: text or voice input
    UI->>LLM: invoke('llm_send', { history, ir, spv })
    Note over LLM: prompt cache:<br/>IR schema + SPV<br/>(static, cached)
    LLM->>API: messages.create (with tools)
    API-->>LLM: tool_use blocks
    LLM-->>UI: tool calls

    loop For each tool_use
        UI->>IR: validate (Zod) + apply
        IR-->>UI: ok | error
        UI->>LLM: tool_result (success/error)
    end

    LLM->>API: continue with tool_results
    API-->>LLM: final assistant text
    LLM-->>UI: render in chat + action pills
```

Key properties:

- **Multi-turn `tool_result`.** The loop continues feeding `tool_result` blocks back until Claude returns a final assistant message, so a single "make the drums punchier and wider" can produce several `addFx` calls and a follow-up explanation in one round trip.
- **Prompt cache.** The IR schema, the SPV JSON, and the tool definitions are pinned in Anthropic's prompt cache. Cache-hit rate matters here — the SPV alone is a few KB but it's on every turn.
- **Validation is hard.** Every tool argument is parsed by Zod before being applied. Validation errors are re-prompted to the model with the diagnostic; the model usually self-corrects within one turn.
- **Action stack.** Every applied mutation is pushed to a stack and surfaced in the chat as an undo pill. Per-call undo is the unit, not per-message.

Latency target from the spec: <2.5s from voice end → audible change for short commands.

## Project I/O

`.aura` files are the IR JSON plus any referenced audio paths (relative to the project root). Save/load lives in `src-tauri/src/commands/project.rs`. MIDI export walks `clip.notes[]` into a standard MIDI file. WAV stem export is the inert path described above.

## Settings and the Keychain bridge

User settings (tempo defaults, theme, BYOK key location) are persisted via Zustand's `persist` middleware under `localStorage.AURA_SETTINGS`. The Anthropic key itself uses a separate path: the renderer calls a Rust IPC bridge (`keychain_set/get/delete`) wrapping the `keyring` v3 crate. Service: `"aura"`, account: `"anthropic"`. If Keychain is unavailable, the key falls back to localStorage with an explicit warning in the Settings UI.

## What's intentionally not here

- **No plugin hosting (AU/VST3).** Deferred to v1.1; the Swift sidecar approach is mapped in [`docs/roadmap.md`](roadmap.md).
- **No cloud anything.** Inference is BYOK direct-to-Anthropic; sample library is local; projects are files on disk.
- **No code-mode parity in v1.** The IR → Strudel direction works; the Strudel → IR reverse parser is gated behind a hidden setting.

For the historical record of deviations during scaffolding (CLI flags that didn't behave, the `ort` version pin, the missing offline renderer, etc.), see [`docs/research/scaffolding-notes.md`](research/scaffolding-notes.md).

## Observability

Aura ships a **vendor-agnostic** telemetry layer in [`src/lib/telemetry.ts`](../src/lib/telemetry.ts). The renderer never imports a specific vendor SDK; instead it dispatches `TelemetryEvent`s to whatever `TelemetryAdapter` is currently active.

```ts
export interface TelemetryAdapter {
  init(opts: { dsn?: string; environment?: string }): Promise<void>;
  capture(event: TelemetryEvent): void;
  flush(): Promise<void>;
}
```

Two built-in adapters ship in the box:

- **`NoopAdapter`** — the default. Used whenever telemetry is disabled (which is the default for every user — strict opt-in).
- **`ConsoleAdapter`** — mirrors errors/events to the developer console. Used in dev, or when the user has opted in but not configured a DSN.

Adapter selection happens once at startup in [`src/main.tsx`](../src/main.tsx):

| `telemetryEnabled` | `telemetryDsn` | adapter         | note                                                       |
| ------------------ | -------------- | --------------- | ---------------------------------------------------------- |
| `false`            | _any_          | `NoopAdapter`   | strict opt-in default                                      |
| `true`             | empty          | `ConsoleAdapter` | dev / preview opt-in, no upstream                          |
| `true`             | set            | `ConsoleAdapter` | placeholder; logs a TODO pointing at the user's real DSN   |

The third row is the wiring point for a real vendor. To enable Sentry (or PostHog, Logflare, etc.) the user does three things:

1. `npm install @sentry/browser`
2. Implement a ~30-line adapter that wraps `Sentry.init`, `Sentry.captureException`, `Sentry.captureMessage`, and `Sentry.flush`.
3. Call `setTelemetry(new SentryAdapter())` after `Sentry.init(...)` — typically from `main.tsx`, replacing the `selectAdapter()` branch.

```ts
// Sketch — not shipped, included here for reference.
import * as Sentry from '@sentry/browser';
import type { TelemetryAdapter, TelemetryEvent } from '@/lib/telemetry';

export class SentryAdapter implements TelemetryAdapter {
  async init(opts: { dsn?: string; environment?: string }) {
    Sentry.init({ dsn: opts.dsn, environment: opts.environment });
  }
  capture(event: TelemetryEvent) {
    if (event.kind === 'error') {
      Sentry.captureException(event.error, { extra: event.context });
    } else {
      Sentry.captureMessage(event.name, { extra: event.props });
    }
  }
  async flush() {
    await Sentry.flush(2000);
  }
}
```

**Where capture happens:**

- [`ErrorBoundary.componentDidCatch`](../src/ui/ErrorBoundary.tsx) forwards every uncaught React error to `captureError(error, { reactInfo: info })`. The fallback UI exposes a "Send crash report" button that calls `flush()`.
- `main.tsx` registers a `window.error` and `window.unhandledrejection` listener so async failures outside React's tree are captured too.
- Any code can call `captureEvent(name, props?)` for one-off product analytics events.

**Privacy.** Audio buffers and the Project IR are **never** captured. The adapter only ever sees:

1. Error objects (message + stack).
2. The React `componentStack` string from `componentDidCatch.info` — class/component names, no props or state.
3. Whatever the caller explicitly passes to `captureEvent`'s `props`.

The toggle in Settings is off by default and the DSN field is empty — no telemetry leaves the user's machine without an affirmative opt-in.
