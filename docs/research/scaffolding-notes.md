# Scaffolding Notes — Aura Foundation (Tasks 1–3)

Date: 2026-05-15
Executed by: Claude Opus 4.7 (1M context)

## Task 1 — Tauri 2.0 + React + TS + Vite

### Deviation: `create-tauri-app` CLI flags
The plan's command was:
```
npm create tauri-app@latest -- --template react-ts --identifier dev.aura.app --name aura --yes
```
`create-tauri-app@4.6.2` does NOT honor `--name`, `--template`, or `--identifier` as long flags
(at least via `npm create` arg-forwarding). It accepted `--yes` and `--identifier`, but
interpreted `--name aura` as positional input and created a directory literally called `--name`.
The default `react-ts` template was selected anyway since `--yes` skipped interactive prompts.

### Resolution
- Moved scaffolded files from `aura/--name/` up to `aura/`.
- Discarded the scaffold's `.gitignore` in favor of the existing one (extended with
  scaffold's `dist-ssr`, `*.local`, `.vscode/*` exclusions during the merge — kept
  original lean version since `dist/` and `node_modules/` are already covered).
- Moved `.vscode/extensions.json` from the nested folder up.
- Renamed `--name` to `aura` in `src-tauri/Cargo.toml` (`[package].name`, `[lib].name`
  became `aura_lib`), `src-tauri/src/main.rs` (`aura_lib::run()`), and
  `src-tauri/tauri.conf.json` (`productName`, window `title`).

### Other notes
- Replaced scaffold's `package.json`, `tsconfig.json`, `vite.config.ts` with the
  exact plan-specified versions.
- Added `--passWithNoTests` to the `test` script so `npm run test` exits 0 before
  any test files exist (plan called this "acceptable"; making it strictly clean
  to satisfy the done-when condition of "0 tests but no errors").
- Tauri dev launch deferred to Task 14 per plan.

## Task 2 — Tailwind + shadcn config + Lucide + Framer Motion
- All installs went through clean.
- Used `tailwindcss@^3.4.0` (Tailwind v4 NOT used; plan pinned v3).

## Task 3 — Strudel + Zustand + Zod
- Zustand and Zod were already installed in Task 1's `package.json`.
- Strudel packages installed at latest available `1.x`.

## Task 7 deviation: @strudel/web typings

`@strudel/web@1.3.0` ships no TypeScript declarations. To keep `tsc --noEmit` clean under
`strict` + `noImplicitAny`, the dynamic `import('@strudel/web')` in `src/engine/strudel.ts`
is annotated with a single-line `@ts-expect-error` comment and cast to a local
`StrudelWebModule` shape (initStrudel/evaluate/hush). The runtime API names from the plan
(initStrudel, evaluate, hush) were verified present on the loaded module in jsdom.

Also: the wrapper wraps the dynamic import in a try/catch so jsdom environments where
`@strudel/core` cannot fully initialize (no AudioContext) degrade gracefully and the
engine still records `lastCode` for downstream consumers.

## Project I/O plan — Strudel offline render probe (2026-05-15)

The Project I/O plan's `src/audio/render.ts` references `renderPattern` from
`@strudel/core`. Probing the installed `@strudel/core@1.2.6` bundle shows it
exports `evalScope` and `evaluate`, but **no `renderPattern` and no `getAudio`**
(grep over `node_modules/@strudel/core/dist/index.mjs` returned zero matches
for `render`, `offline`, or `getAudio` in the export list — only `evalScope` /
`evaluate`, which are live-mode entry points, not offline renderers).

### Resolution
- `renderTrackToBuffer` probes the dynamically-imported module for either
  `renderPattern` or `getAudio` and throws a clear, user-visible error from
  `renderStems` ("Strudel offline renderer unavailable in this @strudel/core
  build. WAV stem export requires renderPattern/getAudio (deferred to v1.1).")
  if neither is present. The import itself does not crash, so other audio
  code paths are unaffected.
- WAV stem export is therefore **wired end-to-end but inert in v1.0** with the
  current Strudel version. MIDI export is fully functional.
- Follow-up for v1.1: either upgrade Strudel to a release that ships an
  offline renderer, or implement a thin in-house renderer that walks the IR
  and uses the OfflineAudioContext directly (bypassing Strudel for stem
  bouncing).
