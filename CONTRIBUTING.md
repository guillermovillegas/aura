# Contributing to Aura

Thanks for your interest in Aura — an AI production copilot for **Ableton
Live 12** on macOS. (Aura began as a Strudel-based standalone DAW; that design
is archived on the `standalone-v0` branch. The current product drives Live
over OSC + a Max for Live device — see [`docs/architecture.md`](docs/architecture.md).)
This document gives you everything you need to run the project, the
conventions we follow, and a map of where things live.

## Running locally

Prerequisites: macOS, Node 20, Rust stable, and Xcode Command Line Tools.

```bash
npm install
npm run dev                       # launches the Tauri shell
```

Set your Anthropic API key (BYOK) on first run via the onboarding flow or the
Settings modal — it is stored in the macOS Keychain via `secureStore`
(`src/lib/secure-store.ts`), with a localStorage fallback when the Keychain
rejects the write (e.g. an unsigned dev binary). Aura never proxies inference.

To talk to Live, drop the `Aura.amxd` device (installed into
`~/Music/Ableton/User Library/Presets/Audio Effects/Max Audio Effect/`) onto a
track in a running Live 12 session.

## Running tests

```bash
npm run test                      # vitest (TypeScript/React)
cd src-tauri && cargo test        # Rust unit + integration tests
```

For the watch loop while iterating:

```bash
npm run test:watch
```

## Conventions

- **TDD** — follow the test-driven workflow described in the global
  `CLAUDE.md`. Write a failing test first, then make it pass.
- **Commit style** — conventional-commit-style messages
  (`feat:`, `fix:`, `refactor:`, `docs:`, `ci:`, etc.). When the work is
  AI-assisted, include a trailing `Co-Authored-By:` line on the commit.
- **Strict TypeScript** — no `any`. Use proper types or `unknown` with
  narrowing.
- **Zod validation** — every external input (LLM responses, file I/O,
  IPC payloads, HTTP responses) must be parsed through a Zod schema.
- **Typecheck before commit** — run `npm run typecheck` and `cargo fmt
  --check` locally; CI will block on either failing.

## Subsystem map

- **Agent** — `src/agent/*` (the `chat.ts` tool-use loop, `context-derive.ts`,
  compatibility-mesh scoring in `score.ts`/`camelot.ts`/`genre-graph.ts`, the
  cross-track `composer.ts`, `production-recipes.ts`) + `src/spv/*` +
  `src-tauri/src/commands/llm.rs`.
- **Ableton control** — `src/ableton/*` (`tools.ts` tool defs + `applyToolCall`,
  `osc.ts` typed OSC + ACK transport, `spv-mapping.ts`) →
  `max-device/aura-extensions/*.js` (V8 `aura-dispatch.js` + `live-api-helper.js`
  → LiveAPI) ← `src-tauri/src/commands/{osc,probe}.rs`.
- **Sample library** — `src-tauri/src/storage/`,
  `src-tauri/src/commands/{library,freesound,splice,sample_watcher}.rs`,
  `src-tauri/src/dsp/*` (CLAP/analysis) + `src/ui/SampleBrowser.tsx`.
- **Knowledge** — `knowledge/**` (588 markdown files) +
  `src-tauri/src/commands/knowledge.rs` (FTS5) + auto-RAG in `chat.ts`.
- **UI** — `src/ui/*` (chat surface, Settings, Session Log, onboarding).

There is no in-app audio engine or project-I/O layer: Live owns audio, and
per-project metadata (references, traces) is keyed by `.als` path in SQLite.

## Adding things

### A new SPV entry

The Semantic Production Vocabulary lives at `src/spv/data.ts`. Add a record
conforming to the `SpvEntry` type in `src/spv/types.ts`. For a hand-tuned
device chain, also add a `word@context` mapping in
`src/ableton/spv-mapping.ts`; otherwise the generic `synthesizeFromEntry`
fallback derives a chain from the entry's `actions[]` automatically.

### A new production recipe

Recipes are markdown-driven: add a file under
`knowledge/production-recipes/<slug>.md` following the existing `Ops` format
(see `sub-bass.md`). `production-recipes.ts` loads it via `import.meta.glob`
and `applyProductionRecipe(trackIndex, "<slug>")` runs its ops. No code
change needed beyond optionally referencing the slug in the `chat.ts` prompt's
role list.

### A new Live tool

Add the tool schema to the `TOOLS` array and a dispatch case in
`applyToolCall` (`src/ableton/tools.ts`), add the matching handler to
`max-device/aura-extensions/live-api-helper.js` AND register its verb in the
`verbs[]` array in `aura-dispatch.js` (a test guards this), and route mutations
through `mutate(...)` so they use the ACK protocol. Add a unit test.
