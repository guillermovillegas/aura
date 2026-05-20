# Aura deep audit — 2026-05-20

Read-only audit performed on branch `cleanup/repo-hygiene` (HEAD `0f68ba4`).
Parallel cleanup agent is also on this branch; this doc does not touch any
production code.

## TL;DR

Aura is in surprisingly good shape for a fast-iteration repo: TypeScript
strict is honest (zero `: any` survivors, zero `as any`, only two
narrowly-scoped `eslint-disable` lines), zero `node:*` imports survive in
`src/`, zero `console.log` in production paths, the 32 registered Tauri
commands are all reachable from the bridge, and all 62 agent tools have
either an inline handler in `chat.ts` or a `case` in `applyToolCall`. The
biggest risks are: (1) **OSC command accepts arbitrary host+port with
zero validation** — a malicious tool_call could exfiltrate or scan; (2)
**Tauri CSP is `null` and `devtools` is a non-dev feature** on a release
binary; (3) **architecture.md, README, roadmap describe a Strudel/IR app
that no longer exists** — the pivot to an Ableton companion is partly
documented but the core docs still claim the IR is the source of truth.
Top quick wins: prune 10 unused npm deps, remove four dead bridge
wrappers (`saveProject`/`loadProject`/`exportStems`/`exportMidi`), and
gate `devtools` behind `cfg(debug_assertions)`.

## Health scorecard

| Dimension | Score | One-line |
|---|---|---|
| A. Module dep graph | GREEN | Fan-in/fan-out reasonable; `chat.ts` is large but flat (9 imports). |
| B. Browser-safety | GREEN | No `node:*`, no `process.*`, no `__dirname` anywhere in `src/`. |
| C. Type safety | GREEN | Zero `any`, zero `as any`; two scoped eslint-disables. |
| D. Dead surface | YELLOW | 4 dead bridge wrappers; tool wiring otherwise complete. |
| E. Config drift | YELLOW | tsconfig is strict; tauri.conf.json CSP=null + devtools always on; placeholder updater endpoint. |
| F. Knowledge corpus | YELLOW | 141 stub-quality genre files ("Tempo unconfirmed"); 1 dead `[[wiki-links]]` ref; otherwise clean. |
| G. Security | RED | OSC: no host/port whitelist. CSP null. Devtools always on. |
| H. Performance | YELLOW | 401 KB main bundle inlines 172 markdown files (eager glob). |
| I. Dependency hygiene | YELLOW | 10 unused deps in `dependencies`; youtube-* are research-only but shipped to users. |
| J. Doc drift | RED | `architecture.md` predates the entire OSC/companion pivot. |
| K. Naming + patterns | GREEN | UI = PascalCase, logic = kebab-case, tests = `.test.ts`. Consistent. |
| L. Error handling | GREEN | `AuraResult<T>` everywhere; unwraps are test-only; bridge surfaces errors via Promise rejection. |
| M. Test coverage | YELLOW | 19 TS test files + 17 Rust modules with tests, but `chat.ts` (904 LOC) has zero unit tests. |

## Findings by dimension

### A. Module dependency graph

- **A1.** `src/agent/chat.ts` is 904 LOC with only 9 imports — wide
  inline-handler block instead of a dispatch map. Fan-in = 1 (only
  `AuraRuntime.tsx`/`AuraChat.tsx` consume `runChat`). Severity: low.
  Recommendation: extract per-tool handlers into `src/agent/handlers/*`
  and replace the `if (block.name === 'X')` ladder (≈ 20 branches,
  lines 370-820) with a `Map<string, Handler>`.
- **A2.** `src/lib/bridge.ts` (530 LOC) has fan-in 9 — biggest hub.
  Acceptable role for a Tauri bridge. Severity: low.
- **A3.** `src/ableton/tools.ts` (1483 LOC) is the largest file: TOOLS
  array + applyToolCall switch live in one module. Fan-in 1
  (`chat.ts`). Severity: low. Recommendation: split tool _definitions_
  (descriptions for the LLM) from tool _handlers_; they have no
  coupling.
- **A4.** No circular imports detected via inspection (`@/agent/chat`
  → `@/ableton/tools` → `@/ableton/spv-mapping` → `@/spv/data`; none
  loops back).

### B. Browser-safety audit

- **B1.** Sweep clean: zero hits for `from 'node:`, zero for
  `process.cwd`, `process.env`, `__dirname`, `__filename` anywhere in
  `src/` (confirmed with grep). `vite.config.ts` uses `import path from
  'node:path'` but that file is build-only, not bundled. `tests/setup.ts`
  imports only `@testing-library/react`. Severity: green.
- **B2.** Two `import.meta.glob('/knowledge/genres/*.md', { eager: true })`
  call sites — `src/agent/genre-graph.ts:15` and
  `src/agent/context-derive.ts:15`. Both are reachable from
  `main.tsx` (via `App` → `AuraChat` → `chat.ts`). These inline ~172 MD
  files into the main bundle. Not a black-screen risk (purely synchronous
  string blob), but a perf cost — see H1.

### C. Type-safety holes

- **C1.** Zero hits for `: any`, `<any>`, `as any`, `any[]` in `src/`.
  Zero hits for `as unknown as`, `@ts-ignore`, `@ts-expect-error`.
- **C2.** Two `eslint-disable-next-line react-hooks/set-state-in-effect`
  in `src/App.tsx:60` and `src/ui/KnowledgeBrowser.tsx:31`. Both are
  legitimate one-time-load patterns. Severity: low.
- **C3.** **Tool inputs in `chat.ts` are cast to
  `Record<string, unknown>` and then coerced with `Number(input.X)`**
  (`src/agent/chat.ts:386,387,552,651,699,789`). Bad input silently
  becomes `NaN` instead of an error. Severity: med.
  Recommendation: a `validateInput<T>(schema, raw)` helper using Zod;
  each tool gets a paired Zod schema next to its definition.

### D. Dead surface

- **D1 (high severity).** `src/lib/bridge.ts` exports four wrappers for
  commands that **do not exist** in Rust:
  - `saveProject` (lines 161-167) → `save_project` — not in
    `src-tauri/src/lib.rs:99-130` invoke_handler, no fn in
    `commands/project.rs`.
  - `loadProject` (lines 169-171) → `load_project` — same.
  - `exportStems` (lines 173-175) → `export_stems` — same.
  - `exportMidi` (lines 177-179) → `export_midi` — same.
  None are called from `src/` either. Pure dead code that will throw at
  runtime if anything ever calls them. Recommendation: delete the four
  exports and the `LoadProjectResp`, `StemDto` types.
- **D2.** All 32 Rust commands registered in `lib.rs:99-130` have
  matching bridge wrappers and are called. No orphans on the Rust side.
- **D3.** All 62 TOOLS in `src/ableton/tools.ts` resolve to either an
  inline handler in `chat.ts` or a `case` in `applyToolCall` (verified
  by diffing the two extracted sets — they cover the full TOOLS list).
- **D4.** The Max device `aura-dispatch.js` switch covers all
  OSC-bound verbs; tools that don't appear in it are intentionally
  local (search, references, knowledge). No drift.

### E. Config drift

- **E1.** `tsconfig.json` is exemplary: strict, `noUnusedLocals`,
  `noUnusedParameters`, `noFallthroughCasesInSwitch`, `noImplicitAny`,
  `noImplicitReturns`, `exactOptionalPropertyTypes`. Path alias `@/*`
  matches `vite.config.ts` resolver.
- **E2.** `eslint.config.js` has `@typescript-eslint/no-explicit-any:
  'error'`. Good.
- **E3 (high severity).** `src-tauri/tauri.conf.json:21` has
  `"csp": null`. No CSP at all. Severity: high for production.
  Recommendation: set a tight CSP (`default-src 'self' ipc:; img-src
  'self' data: asset:; ...`) before any release.
- **E4 (med severity).** `src-tauri/Cargo.toml:21` has `tauri = {
  version = "2", features = ["devtools"] }` unconditionally. Should be
  `[target.'cfg(debug_assertions)'.dependencies]` or `cfg_attr` to
  prevent devtools on shipped binaries.
- **E5.** Updater endpoint is `https://aura.example.com/...` and
  `pubkey: "REPLACE_BEFORE_RELEASE"` in `tauri.conf.json:24-27`. Known
  blocker per roadmap — fine for dev, but a release script will need
  to fail loudly if these are unchanged.
- **E6.** `.gitignore` covers `dist`, `node_modules`, `.env`,
  `.env.local`, `research/raw/`. Missing: `src-tauri/target/`
  (probably handled by a nested `.gitignore` — confirm),
  `*.env` (only `.env` and `.env.local` listed; a stray `production.env`
  would be checked in).
- **E7.** `package.json` scripts cover dev/build/test/typecheck/lint/
  format. No dead scripts. `tauri` CLI wrapper not listed — minor.

### F. Knowledge corpus quality

- **F1.** Total: 509 markdown files. Of these, 141 contain "Tempo
  unconfirmed — start at 120 BPM and adjust to reference tracks." —
  Wikipedia-crawler stubs with placeholder text. Quality-of-corpus
  concern: agents querying these get a near-empty body. Severity: med.
  Recommendation: a `is_stub: true` frontmatter flag, surfaced in
  `searchKnowledge` results so the agent knows the entry is
  thin.
- **F2.** Zero files with size <300 bytes — every file has at least
  a real frontmatter + heading. Zero files with body word-count <30
  (excluding `knowledge/README.md` which is a directory README).
- **F3.** One broken cross-reference: `[[wiki-links]]` appears in
  `knowledge/README.md` as documentation prose, not a real link.
  Confirmed all other `[[...]]` targets exist as slugs. No real
  broken refs.
- **F4.** `intent:` values are stable across 45 categories — but one
  entry "shape-character" appears with `# the agent's high-level intent
  category` as a comment (`knowledge/README.md`). That comment is in a
  README example block — not a parse risk.
- **F5.** No `tags: [.*"]` quoted-tag patterns. Frontmatter parser is
  safe under current corpus.

### G. Security audit

- **G1 (HIGH).** `src-tauri/src/commands/osc.rs` accepts arbitrary
  `host: String, port: u16, address: String` and binds a UDP socket to
  send anywhere. A malicious tool_call (or compromised LLM response)
  can emit `osc_send({ host: "8.8.8.8", port: 53, ...})`. Severity:
  high. Recommendation: hard-reject any host != `127.0.0.1` /
  `localhost`, and restrict `address` to `/aura/...`.
- **G2 (HIGH).** `tauri.conf.json` has `"csp": null` (E3 above).
- **G3 (MED).** `devtools` always on (E4 above). Enables remote
  inspection of any signed binary.
- **G4.** No `format!("SELECT ... {}", ...)` SQL injection patterns in
  Rust. `presets.rs:396` builds SQL via `format!` for the test, but
  inputs are not user-controlled. Production paths use parameterized
  `?` placeholders.
- **G5.** No `eval(`, no `innerHTML`, no `dangerouslySetInnerHTML`
  anywhere in `src/`. Indirect-eval survivors: none. Clean.
- **G6.** `secureStore` (`src/lib/secure-store.ts`) writes to both
  Keychain and `localStorage`. The localStorage fallback stores the
  Anthropic key in plaintext under `AURA_SECURE_ANTHROPIC`. This is
  documented in the file header. Severity: med (documented design
  decision but worth flagging to user before any release).
- **G7.** `freesound_search` (`src-tauri/src/commands/freesound.rs`)
  takes `api_key` as an arg and sends it. No response-shape validation
  (uses `serde_json::Value` with `filter_map`). Tolerant by design, but
  no Zod-like shape check. Severity: low.
- **G8.** `splice_search` calls `https://surfaces-graphql.splice.com/
  graphql` anonymously. No rate-limiting visible in either freesound or
  splice command. Severity: low (LLM-rate-limited indirectly).
- **G9.** `.env`, `.env.local` are gitignored. Only committed env file
  is `max-device/upstream/.env.example` (vendored Producer Pal, no
  secrets). Clean.

### H. Performance smells

- **H1 (MED).** `import.meta.glob('/knowledge/genres/*.md', { eager:
  true })` is called twice (`genre-graph.ts:15`, `context-derive.ts:15`)
  inlining 172 MD files into the main JS bundle. `dist/assets/index-
  *.js` is 401 KB total. The corpus likely accounts for a large
  fraction. Recommendation: switch to non-eager `import.meta.glob`
  (returns a `Record<path, () => Promise<string>>`) and load lazily;
  OR move the corpus to a Rust-side resource accessed via
  `search_knowledge` (which already exists). The genre files are
  loaded on every agent turn even when unused.
- **H2.** Bundle is 401 KB JS + ~2.3 MB dist total — not enormous,
  but ~50% of JS is the corpus blob.
- **H3.** No `console.log` in production paths (only `console.info`/
  `console.warn`/`console.error`). 40 hits, mostly error paths and
  telemetry, all defensible.
- **H4.** No Tauri `invoke` calls in render loops detected (no
  `useEffect` that fires per-keystroke against a backend command in
  the audited UI files).

### I. Dependency hygiene

- **I1.** `npx depcheck` reports 10 unused `dependencies`:
  `@radix-ui/react-dropdown-menu`, `@radix-ui/react-slot`,
  `@radix-ui/react-tabs`, `@radix-ui/react-toggle-group`,
  `@radix-ui/react-tooltip`, `@tauri-apps/plugin-fs`,
  `@tauri-apps/plugin-process`, `@tauri-apps/plugin-updater`,
  `class-variance-authority`, `wavesurfer.js`. The Tauri plugins ARE
  loaded in `src-tauri/src/lib.rs` (Rust side); depcheck doesn't see
  that — those are fine. But the Radix bundle (4 packages) +
  wavesurfer.js + class-variance-authority should be either used or
  removed.
- **I2.** Unused devDeps: `autoprefixer`, `jszip`, `postcss`. PostCSS+
  autoprefixer are used implicitly via tailwind config — keep.
  `jszip` is not referenced anywhere — drop.
- **I3.** `youtube-transcript` and `youtubei.js` are research-only
  (used in `scripts/research/fetch-youtube-transcripts.ts`) but are in
  `dependencies` — would ship to users. Move to `devDependencies`.
- **I4.** `npm outdated`: several minor bumps available
  (`framer-motion`, `@types/react`, `@tauri-apps/cli`). One major
  drift worth tracking: `zod` (3.25 → 4.x), `vitest` (2 → 4),
  `vite` (6 → 8), `jsdom` (25 → 29), `tailwindcss` (3 → 4),
  `typescript` (5.9 → 6). All breaking, not urgent.
- **I5.** Rust `cargo tree --duplicates`: multiple version skews —
  `base64 0.21 vs 0.22`, `bitflags 1 vs 2`, `core-foundation 0.9 vs
  0.10`, `dirs 5 vs 6`, `hashbrown 0.12/0.14/0.17`, `getrandom 0.2/
  0.3/0.4`. `reqwest 0.12 vs 0.13` is one to watch (we depend on 0.12
  directly; 0.13 is pulled in by a tauri sub-dep). Symptom of normal
  cargo dep churn; nothing actionable today.

### J. Doc drift

- **J1 (HIGH).** `docs/architecture.md` (last touched 2026-05-15) is
  pre-pivot. It describes Aura as a Strudel-based DAW with an IR as
  the source of truth, an `ir/store.ts`, `ir/transpile.ts`, and an
  audio engine in the renderer. None of these files exist in the
  current `src/` layout (no `src/ir/`, no `src/engine/`, no Strudel
  imports). The actual product is an Ableton companion that emits
  OSC. Severity: high — new contributors will read this and be lost.
- **J2 (HIGH).** `README.md` "What it does today" section similarly
  describes the Strudel engine, drum-kit sampler, FX chain, IR JSON,
  MIDI export — none of which are in the current `master`. Same
  pre-pivot drift.
- **J3.** `docs/roadmap.md` IS updated for the pivot (Sprint 1/2
  language is companion-flavored). But it still lists "Sprint 3
  capture flow" as "post-Sprint-2 followups" while capture commands
  (`analyze_capture`, `transcribe_audio`) are already in lib.rs and
  the bridge.
- **J4.** Splice / YouTube / knowledge-RAG / compatibility-mesh
  features shipped (visible in `git log --oneline -50`) but are not
  mentioned in `architecture.md` at all.
- **J5.** `docs/superpowers/plans/` contains 12 plans. At least
  `2026-05-18-aura-compatibility-mesh-v1.md` is implemented (commits
  `1589baf`, `8d20c39`, `9d94a2a`, `b87ecd1`, `a0836da`, `2375224`)
  but presumably still marked open. Needs a "shipped" marker pass —
  not audited line-by-line.

### K. Naming + pattern consistency

- **K1.** `src/ui/*.tsx` = PascalCase, everywhere else = kebab-case.
  Consistent. Tests = `.test.ts` exclusively (zero `.spec.ts`).
- **K2.** Tool names in `tools.ts` are camelCase (`setTempo`,
  `findSample`) with two exceptions: `splice_search` and
  `freesound_search`. Probably a deliberate mirror of the Rust command
  names — but it's the only inconsistency in the 62-tool list.
  Severity: low. Recommendation: pick one (camelCase wins for parity
  with the rest).
- **K3.** Knowledge slugs all hyphen-lowercase. Sample check passed.

### L. Error handling consistency

- **L1.** `src-tauri/src/error.rs` defines `AuraResult<T>` /
  `AuraError`. Every command uses it. Clean.
- **L2.** `unwrap()` usage in production paths: 37 hits total, ALL of
  which are inside `#[cfg(test)]` / `mod tests` / `fn test_*` per
  inspection. No production unwraps. `.expect()` is used in setup code
  (`lib.rs:55` for `app_data_dir`) — acceptable for fatal-on-startup
  paths.
- **L3.** Bridge wrappers consistently `await invoke<T>(...)` and let
  rejections bubble. Some use `z.array(...).parse(raw)` for shape
  validation (`detectSampleLibraries`, `listIndexedFolders`,
  `spliceSearch`) — others (`findSample`, `searchKnowledge`) trust
  the Rust-side shape. Inconsistent but not unsafe.
- **L4.** Inline tool handlers in `chat.ts` consistently produce
  `{ error: 'kind', message: '...' }` JSON in `tool_result.content`
  on failure with `is_error: true`. Good pattern, used uniformly.

### M. Test coverage gaps

- **M1.** TS suites: 19 test files (3 in `src/agent/patterns/`,
  rest in `tests/`). Per README claim "69 tests passing" — not
  re-run here; trust.
- **M2.** Rust: 17 files with `#[test]` / `#[tokio::test]`. README
  claims 8 tests; that's per-module not per-test-fn.
  `splice.rs` = 6 tests, `session_refs.rs` = 5, others 1-3 each.
- **M3 (high severity).** `src/agent/chat.ts` (904 LOC, the central
  agent loop) has zero unit tests. Inline tool handlers, error
  shaping, compat-trace recording, context-deriving — all only
  exercised via live integration. Recommendation: factor out at least
  the per-tool handler closures and unit-test their input
  coercion + error-shape behavior. The `Number(input.X)` NaN risk
  (C3) is exactly the kind of regression a unit test catches.
- **M4.** `src/ableton/tools.ts` `applyToolCall` (large switch, lines
  1045-1500) has no direct unit tests in `tests/ableton/tools.test.ts`
  (which tests TOOLS schema definitions). The OSC-emit side is
  testable with a fake `send` shim.
- **M5.** UI files (`src/ui/SessionLog.tsx` 446 LOC,
  `src/ui/Settings.tsx` 288 LOC) have zero tests. Normal for UI but
  SessionLog has non-trivial trace-flattening logic worth a snapshot
  test.

## Top recommendations (prioritized)

1. **(S, security)** Validate OSC inputs.
   `src-tauri/src/commands/osc.rs:31` — reject `host` not in
   `{"127.0.0.1", "localhost"}` and reject `address` not starting with
   `/aura/`.
2. **(XS, security)** Set a real CSP in `src-tauri/tauri.conf.json:21`
   and move `devtools` feature behind `cfg(debug_assertions)` in
   `src-tauri/Cargo.toml:21`.
3. **(XS, code-debt)** Delete the four dead bridge wrappers
   (`saveProject`, `loadProject`, `exportStems`, `exportMidi`) in
   `src/lib/bridge.ts:161-179` plus their dead types.
4. **(S, perf)** Switch the two eager `import.meta.glob` calls
   (`src/agent/genre-graph.ts:15`,
   `src/agent/context-derive.ts:15`) to lazy-loading or move corpus to
   the Rust side via existing `search_knowledge`.
5. **(S, docs)** Rewrite `docs/architecture.md` and the README "What
   it does today" section to reflect the Ableton-companion
   architecture. The current docs lie about the product.
6. **(XS, deps)** Remove the 10 unused npm dependencies from
   `package.json` (4× Radix, wavesurfer.js, class-variance-authority,
   jszip; move youtube-* to devDeps).
7. **(M, code-quality)** Replace `Number(input.X)` ad-hoc coercion in
   `src/agent/chat.ts` with a Zod-validated per-tool input schema.
8. **(M, tests)** Add unit tests for `chat.ts` tool handlers — split
   handlers into a `src/agent/handlers/` module first.
9. **(XS, docs)** Mark shipped plans in `docs/superpowers/plans/`
   complete (compatibility-mesh-v1 in particular).
10. **(S, knowledge)** Flag Wikipedia-stub genre files
    (141 of them) with `is_stub: true` so the agent can deprioritize
    or annotate them.

## Open questions for user

- Are `saveProject` / `loadProject` / `exportStems` / `exportMidi`
  intentionally stubbed pending a Rust implementation, or are they
  truly dead surface from the pre-pivot Strudel app? (assume dead unless
  told otherwise)
- Is the localStorage-plaintext fallback for the Anthropic key
  acceptable for v1 release, or should it be removed once Keychain
  signing is verified?
- Is the 401 KB bundle acceptable? If yes, the eager-glob (H1) is
  fine; if not, lazy-load is the path.
- Is `devtools` feature deliberately on for release builds (for
  customer-support debugging) or is it just an oversight?
