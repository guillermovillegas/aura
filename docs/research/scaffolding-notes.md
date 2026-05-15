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

## Synth + FX plan deviations (Tasks 1–12)

### Task 3 — Drum kit WAVs not present
The 909/808 sample files (`bd.wav`, `sd.wav`, `hh.wav`, `oh.wav`, `cp.wav`) called
for under `public/assets/909/` and `public/assets/808/` are not in the repo yet.
`loadKit` in `src/engine/synths/drum-kit.ts` HEAD-probes the first file in the kit
and silently returns when missing. Drums will be silent until openly-licensed
samples are committed. Mapping is already in place, so dropping WAVs at the
expected paths is the only follow-up needed.

### Strudel API verification (Tasks 2 + 4)
Verified against `@strudel/web@1.3.0` build: `registerSound` and `samples` are
exported. The dynamic registration in `ensureInit` uses these names directly.

### Task 12 — smoke skipped
`npm run dev` (Tauri) deferred. Verified via `npm run typecheck` and
`npm run test` instead, per execution directive.
