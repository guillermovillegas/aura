# Aura black-screen boot debug log

Live log of attempts to fix the Tauri window booting fully black (no UI, no React mount). Each attempt records: hypothesis, fix, result.

## Observed symptom

- Aura window opens, macOS title bar reads "Aura"
- Window content area is solid black (the `bg-bg-0` dark theme color)
- No UI elements, no spinner, no error overlay
- Rust backend logs are normal: "Running target/debug/aura", whisper warning (harmless), no panics
- Vite serves HTTP 200 on `:1420`
- Cargo build is clean
- `tsc --noEmit` is clean
- Tests pass (141/141 agent suite)

Indicates: frontend mounts but React tree fails to render. Possibly a top-level JS exception, blocked import, or runtime error in a startup useEffect that throws before the ErrorBoundary catches.

## Constraints to remember

- **Ableton Live is NOT required to be running.** Aura should render gracefully even when Live is not open and the Max device is not loaded. Any startup code that hits OSC / LOM / Max-device probes MUST tolerate failure without throwing.
- Dev mode (HMR + Vite) must work; production bundle separately.
- The detached `nohup npm run dev` process group dies if the Aura window is closed (it cascades SIGTERM). Restart sequence: `pkill → nohup → disown`.

## Attempt 1 — 2026-05-19 — Rust compile error from a stray edit

**Hypothesis:** patched `get_embedding_by_path` had a type-inference issue with `OptionalExtension::optional()`. Cargo failed; `tauri dev` couldn't restart the binary; frontend showed against no backend = black.

**Fix:** added explicit `row.get::<_, Vec<u8>>(0)` type annotation in `db.rs`. Committed `2b21faa`.

**Result:** cargo clean. Boot was briefly OK but user reported recurrence (became Attempt 3 below).

## Attempt 2 — 2026-05-20 — `node:fs` import in `genre-graph.ts`

**Hypothesis:** Task 2's `genre-graph.ts` had `import { readdirSync } from 'node:fs'` at the top level. Any browser bundle transitively importing it (score.ts → chat.ts → AuraRuntime) crashes during module evaluation. React tree never mounts.

**Evidence:** Curl of `/src/agent/genre-graph.ts` confirmed Vite was rewriting the imports, but `node:fs` is not browser-resolvable.

**Fix:** Replaced fs-based corpus loading with `import.meta.glob('/knowledge/genres/*.md', {query: '?raw', import: 'default', eager: true})`. Markdown gets bundled into JS at build time. Works in both Vite (browser) and vitest (jsdom). Committed `44981c3`.

**Verification:**
- Vite serves `/src/agent/genre-graph.ts` with all 172 corpus paths inlined as imports.
- Curl of `/knowledge/genres/tech-house.md?import&raw` returns 200 with `export default "---\nid: tech-house..."` — Vite's raw-string transform working.
- 22/22 genre-graph tests pass in vitest.

**Result:** User reports STILL BLACK after this fix lands.

## Attempt 3 — 2026-05-20 — investigate further (active)

**Hypotheses to test:**

1. **Stale browser cache.** The Tauri WebView may be serving a cached JS bundle from before the fix. Check.
2. **A different module also has the `node:*` import pattern.** Audit all of `src/agent/` and `src/lib/` for similar imports.
3. **A startup useEffect throws synchronously when Live/OSC isn't available.** Audit `App.tsx`, `main.tsx`, `chat.ts`, and any module imported at boot time for synchronous throws inside top-level code or top-level useEffect bodies.
4. **The ErrorBoundary fallback itself fails to render** (e.g., it imports something broken).
5. **A CSS issue paints everything `bg-bg-0` black with no foreground.** Less likely but cheap to check.

Diagnostic plan:
- Audit imports in `src/main.tsx`, `src/App.tsx`, `src/agent/chat.ts`, `src/agent/context-derive.ts`, `src/lib/bridge.ts` for any `node:*` / `process.cwd` / synchronous fs access
- Reload with full WebView devtools (Tauri honors `inspector` build feature in dev)
- Capture the network panel + console errors from the WebView
- Search online for "Tauri black screen React WebView no error" + similar

### Findings (2026-05-20 audit)

**A. Code audit — browser-incompatible imports.** Grep `src/**/*.{ts,tsx}` for `node:`/legacy bare node imports/`process.*`/`__dirname`/`require(`:

- `src/agent/context-derive.ts:9` — `import { readdirSync, readFileSync, statSync } from 'node:fs'` **BROWSER-UNSAFE**
- `src/agent/context-derive.ts:10` — `import path from 'node:path'` **BROWSER-UNSAFE**
- `src/agent/context-derive.ts:126` — `const DEFAULT_GENRES_DIR = path.resolve(process.cwd(), 'knowledge/genres')` **BROWSER-UNSAFE** (module-eval-time `process.cwd()`)

No other matches. `src/agent/genre-graph.ts` was already fixed in Attempt 2. `src/lib/bridge.ts` uses only Tauri `invoke`. No stray `__dirname`/`require(`/`process.env.*` at module top level anywhere else.

**B. Synchronous-throw audit during boot.**
- `main.tsx::bootTelemetry()` — `useSettings.getState()` + `selectAdapter()` are synchronous and safe; `adapter.init()` is `void`-fired so any rejection is unhandled but not a throw.
- `App.tsx` `useState` initializers — `localStorage.getItem` works in WebView; safe.
- `App.tsx` useEffects — all wrapped in `void (async () => { try { ... } catch {} })()` or have explicit `.catch`. Safe.
- `chat.ts::SYSTEM` constant — built from `SPV.map(...)`. `SPV` import works (data-only module).
- `AuraRuntime.tsx` — does NOT call invoke at module top level.

**Critical finding:** `chat.ts` imports `deriveSessionContext from './context-derive'` (line 32). That import triggers module evaluation of `context-derive.ts`. The TLA `node:fs`/`node:path` imports fail Vite's browser resolver, so module evaluation throws → `chat.ts` fails to load → `AuraRuntime` fails → `App` fails → React.createRoot never gets a chance to commit. Same class of bug as Attempt 2, different file.

The reason `tsc --noEmit` passed: TypeScript resolves `node:fs` via `@types/node`. The reason `vitest` passed: Node's runtime DOES have `fs`. The reason the WebView dies silently: WebKit fetches the rewritten module; Vite's import-analysis plugin rewrites `node:fs` to a 500-error or a stub that throws when imported, depending on plugin chain.

**C. Tauri invoke at module-top-level.** None found.

**D. WebView devtools.** `tauri.conf.json` does not enable devtools and `Cargo.toml` had `tauri = { version = "2", features = [] }` — no `devtools` feature. **In dev mode, Tauri 2.x only enables devtools when the `devtools` Cargo feature is on.** I've added `features = ["devtools"]` to `Cargo.toml` so that right-click → Inspect Element works in future dev runs (rebuild the Rust crate to pick it up).

**E. Web research.** Skipped in favor of code-level evidence — finding (A) is unambiguous.

**F. Boot sequence point of failure.** Step 5 (Vite serves `main.tsx`'s import graph). Specifically the `context-derive.ts` module-evaluation step inside the transitive close of `main.tsx → App.tsx → AuraRuntime.tsx → chat.ts → context-derive.ts`. ErrorBoundary never gets a chance to render because the error happens during module evaluation, BEFORE `ReactDOM.createRoot(...).render(...)` runs in `main.tsx`.

### Fix shipped

Replaced the disk-walking corpus loader in `context-derive.ts` with the same `import.meta.glob('/knowledge/genres/*.md', {query:'?raw', import:'default', eager:true})` pattern used in `genre-graph.ts`. The tempo-bucket builder now iterates the inlined `Record<absolutePath, rawText>` map instead of `readdirSync`/`statSync`/`readFileSync`. Dropped `DEFAULT_GENRES_DIR` (no more `process.cwd()` at module-eval). Removed `genresDir?: string` from the `DeriveDeps` interface (tests inject `genres: GenreNode[]` instead; no test passed `genresDir`).

Result:
- `tsc --noEmit` clean.
- `vitest run` — **339 tests passing (22 files)**. No regressions; all 18 `context-derive.test.ts` cases green.
- `loadTempoBucket()` works in both Vite (browser) and vitest (jsdom).

Also enabled Tauri devtools so the user can right-click → Inspect Element in dev:
- `src-tauri/Cargo.toml`: `tauri = { version = "2", features = ["devtools"] }`
- Requires `cargo build` / `tauri dev` restart to take effect.

### To self-diagnose next time

1. Rebuild Tauri (`cargo build` in `src-tauri/` or just restart `tauri dev`).
2. When the WebView opens (even if black), right-click anywhere → Inspect Element.
3. Console tab: any `[vite] Failed to load module ...` / `Uncaught SyntaxError` / `ReferenceError: process is not defined` is the smoking gun.
4. Network tab: filter for `.ts`/`.tsx`/`.js`, sort by status. Any 500 from `/src/...` will identify the broken file by path.

