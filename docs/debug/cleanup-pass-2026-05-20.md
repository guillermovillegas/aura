# Repo hygiene cleanup — 2026-05-20

Moderate cleanup pass on branch `cleanup/repo-hygiene`. Time budget 4h.
The `tauri dev` watcher (PID 10628) stayed alive throughout; all edits
flowed through HMR or incremental cargo rebuilds.

## Summary by pass

| Pass | Topic | Commit | Files touched |
|---|---|---|---|
| 1 | Lint + cargo warnings | `78f762e` | 12 |
| 2 | `docs/` navigation index | `45a152c` | 2 |
| 3 | `knowledge/` category index | `0f68ba4` | 1 |
| 4 | Consolidate near-dup corpus categories | *(skipped — no consolidation warranted; documented inline in pass 3)* | — |
| 5 | Retire dead-code paths | `c8ca054` | 1 |
| 6 | Triage stale TODOs | `4f85102` | 4 |

Total: **5 commits, 20 files touched**, all on `cleanup/repo-hygiene`,
each with the `Co-Authored-By: Claude Opus 4.7 (1M context)` trailer.

## Test / lint deltas

|  | Before | After |
|---|---|---|
| ESLint errors | 3 | 0 |
| ESLint warnings (`--max-warnings=0`) | 27 | 0 |
| Vitest tests | 339 passing in 22 files | 339 passing in 22 files |
| Cargo `--lib` tests | 37 passing | 37 passing |
| Cargo build warnings | 0 | 0 |

(The README's "69 tests passing" figure is stale — the suite has grown
to 339. Not changed in this pass; flagged below as a follow-up.)

## Pass-by-pass detail

### Pass 1 — lint + cargo

- 27 stale `// eslint-disable-next-line no-console` directives stripped
  from `scripts/research/*.ts`. The `no-console` rule was never
  configured in `eslint.config.js`, so every directive was an unused
  disable. Console logging is intended in research CLI tools.
- `src/agent/context-derive.ts:143` — useless `\-` escape in BPM-range
  regex character class. Fixed.
- `src/App.tsx:56` and `src/ui/KnowledgeBrowser.tsx:28` — two
  `react-hooks/set-state-in-effect` errors. Both are intentional
  external-system synchronization (Keychain hydration; FTS5 search
  reset on empty query) — tight per-line disables + reason comments.
- `src-tauri` cargo build clean (no warnings) with the dev watcher's
  incremental cache. The `lib.rs` `add_session_reference` /
  `clear_session_references` / `list_session_references` imports
  flagged in the brief are all registered in `invoke_handler` (lines
  129–131) — no unused-imports warning.

### Pass 2 — docs/ index

New `docs/README.md` with a table per subfolder (research/, debug/,
superpowers/plans/, superpowers/specs/) — each doc gets a one-line
description + date. Root `README.md` gains a "Docs" section linking
to the index.

### Pass 3 — knowledge/ index

Expanded `knowledge/README.md` from a bare schema reference to a full
category index for all 39 categories (~600 files):

- File count + intent (parsed from frontmatter) + scope + 2 examples
  per category.
- An "Adjacent-category cheat sheet" calling out the boundaries that
  trip humans up: sound-design vs sound-design-principles,
  techniques vs effects, mix-problems vs positive shaping (low-end /
  brightness / dynamics), vocals vs vocal-tracking, arrangement vs
  song-structure vs tempo-feel, synthesis vs synth-mapping.

### Pass 4 — corpus consolidation (NOT performed)

After inspecting all candidate pairs, **no consolidation was warranted**.
Each pair the brief flagged turned out to be a genuine, intentional
split:

- `sound-design/` vs `sound-design-principles/` — recipe vs philosophy.
  Recipe files (`program-a-808.md`, `design-reese-bass.md`) have device
  parameter values; principles files (`frequency-real-estate.md`,
  `narrative-function-of-sound.md`) teach a way of thinking. The split
  is now explicit in `knowledge/README.md`.
- `techniques/` vs `workflows/` — single DSP move vs multi-step recipe.
- `mix-problems/` vs `mastering/` — symptom vs subdomain. Distinct.
- `genres/` (172 files) — `wc -l` minimum is 33 lines; every file has a
  frontmatter block + structured body. Nothing stub-y enough to retire.
- `vocals/` vs `vocal-tracking/` — processing vs recording. Distinct.
- `effects/` vs `techniques/` — aesthetic-per-family vs DSP technique.

The README's cross-link cheat sheet documents these decisions so a
contributor (or the agent) knows where to put a new file.

### Pass 5 — dead code

Audited:

- `src/agent/chat.ts` tool handlers vs `src/ableton/tools.ts` registry
  — every prompt-mentioned tool name resolves to a registered tool;
  every registered tool either has an explicit handler or routes
  through `applyToolCall`'s catch-all. **Nothing dead.**
- `src-tauri/src/commands/` `#[tauri::command]` defs vs `lib.rs`
  `invoke_handler` — every defined command is registered. **Nothing
  dead.**
- `src/lib/bridge.ts` exports vs callers across `src/` — found 5
  exports with zero non-self callers:
  - `analyzeCapture` — Rust backing still alive and registered. **Left
    in place** with a flag below (decision required).
  - `saveProject`, `loadProject`, `exportStems`, `exportMidi` — Rust
    backings (`save_project`, `load_project`, `export_stems`,
    `export_midi`) were removed in the Ableton pivot. These TS
    wrappers would fail at runtime with "command not registered".
    **Removed** along with their related type exports (`AssetRefDto`,
    `LoadProjectResp`, `StemDto`).
- `src/agent/chat.ts:454` `description`-source `addReference` branch
  flagged in the brief — verified intentional. Surfaces a clean error
  for an enum value (`'description'`) that's still part of the input
  contract. The TODO is version-tagged (`TODO(v1.5)`). Left in place.

### Pass 6 — TODOs

Surveyed 15 TODO/FIXME comments across `src/`, `src-tauri/src/`,
`scripts/`:

- **12 dated** with `TODO(2026-05-20):` + a clearer action description:
  10 `smoke-verify` comments in `src/ableton/spv-mapping.ts` (need a
  Live smoke-test pass); the ConsoleAdapter stub in
  `src/lib/telemetry.ts`; the over-collection comment in
  `scripts/research/fetch-output-learn.ts`; the seed-list comment in
  `scripts/research/fetch-splice-glossary.ts`.
- **2 left untouched**: `TODO(v1.5):` in `src/agent/chat.ts` (already
  version-tagged + actionable); the `(TODO)` status marker inside the
  scripts/research/README.md table.
- **0 deleted** — no superseded TODOs found.

## Things deliberately NOT done

- **`analyzeCapture` removal** — TS callers gone (capture UI now uses
  Whisper transcription via `transcribeAudio`), but the Rust
  `analyze_capture` command + basic-pitch ONNX path are still
  registered and lib-tested. Pulling it would cascade into Rust
  cleanup that is out of scope for "moderate". **Decision needed:** is
  audio→MIDI capture coming back in the companion (in which case
  preserve), or is Whisper-only the final shape (in which case retire
  the Rust path in a follow-up)?
- **Corpus consolidation** — see Pass 4. The boundaries are real;
  merging would lose information.
- **README test-count update** — root README still claims "69 tests
  passing across 15 files" but the suite is now 339 tests across 22
  files. Not in this cleanup's scope (the brief was lint / docs index
  / dead code / TODOs); flagged as a follow-up.
- **Folder restructures** — explicitly out of scope.

## Open follow-ups for the user

1. Decide on `analyzeCapture` / `analyze_capture` Rust command.
2. Bump README test counts to reflect current totals (339 / 37).
3. The `TODO(2026-05-20): smoke-verify` lines in `spv-mapping.ts` are
   blocking on a Live smoke-test pass — once Sprint 2's Live device
   work lands, walk through them.
4. The dated TODOs in `scripts/research/fetch-output-learn.ts` and
   `fetch-splice-glossary.ts` are blocked on actual content audits and
   could roll into the next research session.
5. `TODO(v1.5):` for the CLAP text encoder (`src/agent/chat.ts:457`)
   stays parked — needs `clap-text.onnx` bundled.

---

## Phase 2 — security hardening + doc rewrite (2026-05-20, later)

Second pass against deep-audit-2026-05-20.md RED findings. Six atomic
commits appended to `cleanup/repo-hygiene`.

| Pass | Topic | Commit | Files |
|---|---|---|---|
| 1 | OSC host/port/address allowlist + 7 unit tests | `8c915dd` | 1 |
| 2 | Tauri CSP set + devtools gated to dev builds | `ff793d2` | 4 |
| 3 | Rewrite `docs/architecture.md` for Ableton pivot | `38b8157` | 1 |
| 4 | Rewrite root `README.md` front matter | `8e50e24` | 1 |
| 5 | Remove 8 unused npm deps + move 2 to devDeps | `64f0456` | 2 |
| 6 | README "Recent work" + close-out | *(this commit)* | 2 |

### Verification deltas

|  | After Phase 1 | After Phase 2 |
|---|---|---|
| ESLint (--max-warnings=0) | 0 | 0 |
| TypeScript `tsc --noEmit` | clean | clean |
| Vitest | 339 / 22 files | 339 / 22 files |
| Cargo `--lib` tests | 37 | **43** (+6 OSC tests; original 1 OSC test was replaced by 7) |
| Cargo build warnings | 0 | 0 |
| `vite build` | green | green (1.1 MB main, no change) |
| Unused npm deps (depcheck) | 13 | 3 (the three Tauri plugins — false positive, used by Rust) |

### Security posture changes

- **G1 (HIGH) resolved.** `osc_send` rejects non-localhost hosts,
  non-`/aura/` addresses, and any port != 8765. Unit-tested.
- **G2 (HIGH) resolved.** Tauri CSP set in `tauri.conf.json`. Rationale
  in `docs/security/csp.md`. The renderer makes no HTTPS calls, so
  `connect-src` is `'self' ipc: http://ipc.localhost` only.
- **G3 (MED) resolved.** Tauri `devtools` feature moved behind a Cargo
  `dev-tools` feature; `npm run dev` opts in, `tauri build` does not.

### CSP exceptions found during testing

None — the renderer never calls `fetch`/`XMLHttpRequest` directly
(every HTTPS endpoint is in Rust via `reqwest`), so the strict
`connect-src` did not need widening for Anthropic / Splice / Freesound.

### Phase 2 open follow-ups

1. Tighten CSP `style-src` / `script-src` away from `'unsafe-inline'`
   once Tailwind v4 + Radix shadow-DOM nonce support are usable.
2. Lazy-load the 172-file genre corpus (deep-audit H1) — current
   `vite build` shows the main chunk at 1.1 MB.
3. Replace ad-hoc `Number(input.X)` coercion in `src/agent/chat.ts`
   with per-tool Zod schemas (deep-audit C3 / M3).
4. Update `docs/roadmap.md` to mark Sprint 3 capture flow items as
   shipped where applicable (deep-audit J3).
5. Mark `2026-05-18-aura-compatibility-mesh-v1.md` plan as shipped
   (deep-audit J5).
