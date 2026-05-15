# Contributing to Aura

Thanks for your interest in Aura — an AI-assisted, Strudel-powered DAW for
macOS. This document gives you everything you need to run the project, the
conventions we follow, and a map of where things live.

## Running locally

Prerequisites: macOS, Node 20, Rust stable, and Xcode Command Line Tools.

```bash
npm install
npm run dev                       # launches the Tauri shell
```

Set your Anthropic API key for the agent before launching the app:

```bash
export AURA_ANTHROPIC_KEY="sk-ant-..."
```

(The app also supports BYOK via the Settings modal once running.)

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

- **IR core** — `src/ir/{schema,store,transpile,tools}.ts`
- **Engine** — `src/engine/strudel.ts`, `src/engine/synths/`,
  `src/engine/fx/`
- **Capture** — `src/audio/*` + `src-tauri/src/dsp/*` +
  `src-tauri/src/commands/capture.rs`
- **Sample library** — `src-tauri/src/storage/`,
  `src-tauri/src/commands/library/`, `src-tauri/src/commands/freesound.rs`
  + `src/ui/SampleBrowser.tsx`
- **Agent** — `src/agent/{chat,action-stack}.ts` + `src/spv/*` +
  `src-tauri/src/commands/llm.rs`
- **Project I/O** — `src-tauri/src/commands/project.rs` +
  `src/audio/{render,midi,encode}.ts`
- **UI** — `src/ui/*` (the DAW chrome itself)

## Adding things

### A new SPV entry

The Strudel Pattern Vocabulary lives at `src/spv/data.ts`. Add a new
record there that conforms to the `SpvEntry` type exported from
`src/spv/types.ts`. The agent's retriever will pick it up automatically.

### A new FX module

1. Register the FX in `src/engine/fx/registry.ts` (this is the source of
   truth for what the engine knows how to instantiate).
2. Teach the transpiler about it in `src/ir/transpile.ts` so that IR
   nodes referencing the new FX produce valid Strudel code.
3. Add a test covering the IR → Strudel transpile path.
