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

---

## Capture Pipeline notes (Tasks 1–13)

Date: 2026-05-15
Executed by: Claude Opus 4.7 (1M context)

### Basic Pitch ONNX model — missing-graceful behavior

The Basic Pitch ONNX model (`src-tauri/resources/models/basic-pitch.onnx`) is **not yet
bundled** with the repository. The file is large (>20MB) and downloaded separately from
Spotify's [basic-pitch](https://github.com/spotify/basic-pitch) repo (MIT-licensed).

Behavior when the model is missing:

- `BasicPitch::load(path)` returns `AuraError::Config("model file missing: ...")` if the
  file does not exist OR is < 1024 bytes (i.e. only a placeholder is bundled).
- In `lib.rs::setup`, the model load is attempted but **failures only log a warning** —
  the application starts with `ModelState(Mutex<Option<BasicPitch>>)` containing `None`.
- `analyze_capture` checks the optional model state. When `None`, it still runs onset
  detection and voice-kind heuristics, but returns `notes: []`. `kind` may still be
  `hum`, `sing`, `beatbox`, or `unknown` — the renderer's beatbox pattern path will
  work end-to-end without the model, but melodic transcription is disabled.

Placeholder bundling: `src-tauri/resources/models/placeholder.onnx` is a tiny text file
checked into git purely to satisfy Tauri's resource glob (`resources/models/*.onnx`).
It is **not** a real ONNX model and is rejected by `BasicPitch::load`'s size check.

To install the real model:
1. Download from spotify/basic-pitch (the ONNX export).
2. Place at `src-tauri/resources/models/basic-pitch.onnx`.
3. Delete `placeholder.onnx`.
4. Rebuild — warning in setup goes away, `analyze_capture` returns notes.

### ort crate version

Pinned to `=2.0.0-rc.10`:
- `rc.4`–`rc.9` fail to compile against rustc 1.95 (fn-pointer method-resolution).
- `rc.12` has an unresolved `VitisAI` field reference on `OrtApi`.
- `rc.10` builds cleanly on Apple Silicon + rustc 1.95.

The output extraction API in `rc.10` differs from the plan as written: `outputs[i]
.try_extract_tensor::<f32>()` returns a tuple `(&ort::tensor::Shape, &[f32])` rather
than a Tensor view. The shape `.as_ref()` gives `&[i64]`, and the slice is already
contiguous, so we use it directly instead of `as_slice()`.

### Skipped: live `npm run dev` smoke in Task 13

The plan's Task 13 step 1 launches `tauri dev` for an interactive smoke test. That
command blocks the worker indefinitely, so it was skipped in this automated run.
Build green + tests green serve as the gate; the milestone commit is empty.
---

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
---

## Sample Library — Task 3 (CLAP embeddings)

Date: 2026-05-15

**Status as of 2026-05-15:** Real `ort`-based inference is implemented. The
`Clap::load` + `Clap::embed` bodies are no longer stubs. Behavior is
identical when the ONNX file is absent (returns Config error; library
indexer treats this as soft-fail). To enable semantic sample search, drop
the LAION-CLAP audio encoder ONNX at
`src-tauri/resources/models/clap-audio.onnx`.

Implementation notes:

- `Clap::load(path)` reads the file, rejects missing or sub-1KB placeholder
  files with `AuraError::Config("clap model missing: <path>")`, and otherwise
  builds an `ort::session::Session` via `Session::builder().commit_from_file`
  (same pattern as `basic_pitch.rs`).
- `Clap::embed(audio_48000)` pads/truncates the input to exactly 480_000
  samples (10s @ 48kHz), wraps it in an `ndarray::Array2<f32>` of shape
  `(1, 480_000)`, and runs the session via `self.session.run(ort::inputs![…])`.
  The output tensor is extracted with `try_extract_tensor::<f32>()` (which
  returns `(&Shape, &[f32])` in `ort = 2.0.0-rc.10`) and copied into a
  `Vec<f32>` (expected to be 512-dim).
- `commands::library::index_one` continues to treat a missing CLAP as
  soft-fail: BPM, key, duration, and the row in `samples` are still
  persisted; only the `sample_vec` row is skipped.
- `commands::library::find_sample` falls back to filename-LIKE search when
  no embeddings are available.
- `lib.rs` stores `Option<Clap>` in `LibState` so the app boots without a
  model.

License caveat: the LAION-CLAP weights are released under **CC BY-NC 4.0**
(non-commercial). See `THIRD_PARTY_LICENSES.md`. Do not bundle the ONNX in
distributable builds without resolving the licensing question; the current
design expects users to drop the model into the resource path locally.

---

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

---

## Polish + Packaging (Tasks 1–7) — 2026-05-15

Tasks 1–7 of `docs/superpowers/plans/2026-05-15-aura-polish-packaging.md` are landed.
**Task 8 is intentionally skipped** — it is the user's manual release step
(requires Apple Developer cert in the local Keychain plus several env vars).

### What the user still needs to do before shipping v0.1.0

1. **Apple Developer ID Application certificate**
   - In `src-tauri/tauri.conf.json` → `bundle.macOS.signingIdentity`, replace
     `"Developer ID Application: Your Name (TEAMID)"` with the actual cert name
     as it appears in your Keychain (e.g. `security find-identity -v -p codesigning`).

2. **Tauri updater signing keypair**
   - Generate: `npm run tauri signer generate -- -w ~/.tauri/aura.key`
   - Replace `"REPLACE_BEFORE_RELEASE"` in `tauri.conf.json` →
     `plugins.updater.pubkey` with the printed public key.
   - At build time, export `TAURI_SIGNING_PRIVATE_KEY` (path or contents) and
     `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.

3. **Update endpoint**
   - In `tauri.conf.json` → `plugins.updater.endpoints`, replace
     `https://aura.example.com/updates/...` with the real CDN URL hosting the
     `latest.json` manifest. Tauri substitutes `{{target}}`, `{{arch}}`, and
     `{{current_version}}` at runtime.

4. **Notarization env vars** for `scripts/build-release.sh`:
   - `APPLE_ID` (Apple ID email)
   - `APPLE_TEAM_ID`
   - `APPLE_APP_PASSWORD` (app-specific password from appleid.apple.com)
   - `TAURI_SIGNING_PRIVATE_KEY` + `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`

5. **Run the release** (Task 8, manual):
   ```
   bash scripts/build-release.sh
   ```
   Then verify with:
   ```
   spctl --assess --type exec -v src-tauri/target/aarch64-apple-darwin/release/bundle/macos/Aura.app
   ```
   Expected: `"Aura.app: accepted source=Notarized Developer ID"`.

6. **Tag the release**: `git tag v0.1.0`.

### Implementation notes

- **Zustand was already installed** (^5.0.0). The plan's `npm install zustand@^5`
  step was a no-op.
- **Settings store**: persisted via `zustand/middleware`'s `persist` under
  `localStorage` key `AURA_SETTINGS`. The test resets state in `beforeEach`
  since the store is a module-level singleton across tests.
- **Settings UI** is wired through `TopBar`'s gear button — it already existed,
  just needed an `onOpenSettings` prop.
- **Onboarding gate** uses `localStorage.AURA_ONBOARDED === '1'` to decide
  whether to show the wizard. The wizard writes that flag in step 3.
- **Updater check-on-launch** uses native `confirm()` per the plan. Aura's
  CLAUDE.md flags this as "not great UX" but it's acceptable for v0.1.
- **Keychain bridge** (`src/lib/bridge.ts → keychain`) maps to Rust commands
  `keychain_set/get/delete` using the `keyring` v3 crate. Service name is
  `"aura"`; the only account in use today is `"anthropic"`.
- **`Settings` import name collision**: `lucide-react`'s `Settings` icon and
  our new `Settings` component would clash if imported in the same file. They
  aren't — the icon stays in `TopBar`, the modal component is imported only in
  `App.tsx`.

## Whisper voice-to-text in chat composer (2026-05-15)

- **Crate**: `whisper-rs = "0.16"` (latest as of 2026-05-15; spec called for 0.13
  but that's no longer the head of the major line).
- **Model file**: `src-tauri/resources/models/whisper-base.en.bin`. We chose
  `base.en` over `tiny.en` for noticeably better punctuation/casing on
  short composer-length English clips; the size delta (~74MB vs ~39MB) is
  acceptable for a desktop bundle. Users download from
  https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin
  and place it at the resource path above.
- **Loading pattern** mirrors Basic Pitch / CLAP: lib.rs `setup` resolves the
  resource path via `BaseDirectory::Resource`, calls
  `WhisperContext::new_with_params`, and stores `Option<WhisperContext>` in a
  managed `WhisperState`. Missing model → log warning, store `None`. The
  `transcribe_audio` command returns `AuraError::Config("whisper model
  missing")` when `None`, and the React composer surfaces "whisper model
  missing" inline (auto-clears after 2s).
- **API gotcha**: in `whisper-rs` 0.16, `WhisperState::full_n_segments()`
  returns `i32` directly (not `Result`). The older 0.13-era examples on the
  internet pattern-match `.map_err(...)?` here, which fails to compile.
  Segments are accessed via `state.get_segment(i)` →
  `WhisperSegment::to_str_lossy()`.
- **Audio path**: composer → `MediaRecorder` → webm Blob → `blobToWav(blob,
  16_000)` (existing helper) → `Uint8Array` over the bridge → Rust decodes via
  `dsp::wav::decode_mono(bytes, 16_000)` → f32 samples → `WhisperState::full`.
  Whisper requires exactly 16kHz mono f32, which the existing WAV decoder
  already produces.
- **UX**: mic button to the LEFT of the composer input; click → record (pulsing
  via `framer-motion` `animate` scale), click again → stop + transcribe (spinner +
  "transcribing…" placeholder), then prepend/append result to the existing
  input value so the user can edit before pressing Enter. Errors render inline
  in `text-accent-warm` and auto-clear after 2s. Lucide icons: `Mic`,
  `MicOff`, `Loader2`.
- **Concurrency**: `WhisperContext::create_state()` is called per request, so
  parallel transcriptions across windows would work; the outer `Mutex` only
  guards `Option<WhisperContext>` (lifetime of the model). Backend test
  `missing_model_returns_config_error` covers the graceful-degradation path
  without needing the 74MB GGML asset in CI.
