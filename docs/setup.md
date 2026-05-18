# Setup

First-time setup for Aura development. If you just want a high-level overview, the [README](../README.md) is shorter; if you want to know *why* a step is the way it is, [`docs/research/scaffolding-notes.md`](research/scaffolding-notes.md) is the historical record of every deviation we made during the initial build.

## System requirements

- **macOS** on Apple Silicon. v1 is Mac-only and the project is tested on `aarch64-apple-darwin`. Intel Macs are untested.
- **Node.js 20+** — `node -v` should report `v20.x` or newer.
- **Rust stable**, currently pinned to `rustc 1.95+` for the `ort = 2.0.0-rc.10` crate (see scaffolding notes). Install via `rustup`.
- **Xcode Command Line Tools** — `xcode-select --install`. Needed for code-signing tooling and the macOS SDK headers Tauri pulls in.
- **An Anthropic API key** (BYOK). Aura will not run the agent without one.

## Step-by-step

### 1. Clone and install JS deps

```bash
git clone <your-fork> aura
cd aura
npm install
```

### 2. Pre-build the Rust side

```bash
cd src-tauri
cargo build
cd ..
```

The first build is slow (Symphonia, `ort`, `rusqlite` bundled, sqlite-vec all compile). Subsequent builds are fast.

### 3. Verify tests pass

```bash
npm run test              # ~69 Vitest tests
(cd src-tauri && cargo test)  # ~8 Rust tests
```

Green on both is the gate for a working scaffold.

### 4. Run in dev

```bash
npm run dev
```

This launches Tauri's dev shell, which spawns Vite for the renderer and runs the Rust backend with hot-reload. The app window opens to the 3-step onboarding flow on first launch.

## Optional: Basic Pitch model

For melodic transcription on captured audio (humming, singing, plucks).

```bash
# From the project root:
curl -L -o src-tauri/resources/models/basic-pitch.onnx \
  https://github.com/spotify/basic-pitch/raw/main/basic_pitch/saved_models/icassp_2022/nmp.onnx
```

(Verify the URL against the upstream [spotify/basic-pitch](https://github.com/spotify/basic-pitch) repo — they occasionally re-organize the ONNX export path.)

Then delete the placeholder Aura ships to keep Tauri's resource glob happy:

```bash
rm src-tauri/resources/models/placeholder.onnx
```

Rebuild. The warning that prints during `setup` (`model file missing: …`) will be gone, and `analyze_capture` will return real MIDI notes. Until you do this, the capture pipeline still runs — onset + voice-kind detection work, beatbox patterns work — but melodic captures will come back with `notes: []`.

## Optional: Whisper model

For voice-to-chat (push-to-talk mic in the composer). Run `bash scripts/fetch-whisper-model.sh` to install Whisper. The script downloads `ggml-base.en.bin` (~148 MB) into `src-tauri/resources/models/whisper-base.en.bin`, is idempotent, and verifies the transferred size. Set `WHISPER_MODEL=tiny.en` or `WHISPER_MODEL=small.en` to pick a smaller/larger variant. Restart `npm run dev` after install; the absence of "whisper model not loaded" in stderr confirms it loaded.

## Optional: CLAP audio encoder

For semantic ("sounds like a deep sub bass") sample search instead of filename matching. This requires re-enabling the `ort` + `ndarray` deps that were stripped from `Cargo.toml` during scaffolding; the exact restore steps are in [`docs/research/scaffolding-notes.md`](research/scaffolding-notes.md) under "Sample Library — Task 3 (CLAP embeddings)".

In short:

1. Restore `ort` and `ndarray` in `src-tauri/Cargo.toml` (the `ort` line is already present; CLAP also needs `ndarray`).
2. Place a LAION-CLAP audio encoder ONNX at `src-tauri/resources/models/clap-audio.onnx`.
3. Register the file in `src-tauri/tauri.conf.json` → `bundle.resources` (the glob `resources/models/*.onnx` already covers it).
4. Replace the stub bodies of `Clap::{load, embed}` in `src-tauri/src/dsp/clap.rs` with the real inference code from the Task 3 plan.

Filename LIKE search keeps working with no model installed.

## Optional: drum kits

The default kits map to `public/assets/909/` and `public/assets/808/` and expect:

```
bd.wav   # kick
sd.wav   # snare
hh.wav   # closed hat
oh.wav   # open hat
cp.wav   # clap
```

`loadKit` in [`src/engine/synths/drum-kit.ts`](../src/engine/synths/drum-kit.ts) HEAD-probes the kick and silently returns if the kit is missing — your drum tracks will be silent but the rest of the app is unaffected. Drop in any openly-licensed samples (e.g., the [Free 909 pack from MachineDrum](https://machines.hyperreal.org/) clones, or your own kits) using those filenames.

Honor whatever license attaches to the samples you commit; if you fork Aura with kits bundled, list them in [`THIRD_PARTY_LICENSES.md`](../THIRD_PARTY_LICENSES.md).

## Anthropic API key

You have two storage options. The first is the default and what the onboarding wizard sets up.

### Option A — macOS Keychain (recommended)

1. Launch Aura (`npm run dev`).
2. Step through onboarding, paste your key into step 2.
3. Behind the scenes the renderer calls the Rust `keychain_set` IPC, which writes to `service=aura, account=anthropic` via the `keyring` v3 crate.
4. Inspect: `security find-generic-password -s aura -a anthropic -w` will print it back.

To rotate or remove the key later, the Settings modal (gear icon in the top bar) has explicit set/delete buttons.

### Option B — localStorage fallback

If the Keychain bridge fails (e.g., Keychain access denied), the Settings UI offers a localStorage fallback. The key is stored under `AURA_SETTINGS` (plain text) and is **less secure** — anyone with read access to your user data dir can see it. Prefer Keychain unless you have a reason not to.

## Troubleshooting

### `model file missing: …/basic-pitch.onnx` on launch
Expected if you haven't installed Basic Pitch. The warning is non-fatal. See "Optional: Basic Pitch model" above.

### `clap model missing` in capture logs
Expected and non-fatal — sample search falls back to filename matching. See "Optional: CLAP audio encoder."

### `Strudel offline renderer unavailable` when exporting WAV stems
Known limitation in v1. `@strudel/core@1.2.6` doesn't expose `renderPattern` or `getAudio`. MIDI export still works. We're tracking either a Strudel upgrade or an in-house renderer for v1.1. Details in [`docs/research/scaffolding-notes.md`](research/scaffolding-notes.md).

### `npm run dev` succeeds but no sound from drum tracks
The 909/808 kit WAVs aren't installed. See "Optional: drum kits."

### `cargo build` fails on `ort` or `ndarray`
Check your Rust version (`rustc --version`). We pin `ort = 2.0.0-rc.10` because `rc.4`–`rc.9` don't compile on rustc 1.95 and `rc.12` has a `VitisAI` API regression. If you've globally upgraded `ort`, revert to the pinned version.

### `npm run dev` shows a blank window
Open the WebKit Inspector (right-click → Inspect) and check the renderer console. Most blank-window cases are either a Vite HMR crash (restart `npm run dev`) or a Zod validation failure parsing a stale `.aura` project file from disk — clearing `localStorage` resets the app to onboarding.

## Building a release (manual)

The repo includes `scripts/build-release.sh` which signs and notarizes a `.dmg`. Required env:

```bash
export APPLE_ID=...                       # your Apple ID email
export APPLE_TEAM_ID=...                  # 10-char team ID
export APPLE_APP_PASSWORD=...             # app-specific password from appleid.apple.com
export TAURI_SIGNING_PRIVATE_KEY=...      # path to or contents of the updater key
export TAURI_SIGNING_PRIVATE_KEY_PASSWORD=...
```

Then:

```bash
bash scripts/build-release.sh
spctl --assess --type exec -v \
  src-tauri/target/aarch64-apple-darwin/release/bundle/macos/Aura.app
# Expect: "Aura.app: accepted source=Notarized Developer ID"
```

You will also need to:

1. Replace `signingIdentity` in `src-tauri/tauri.conf.json` → `bundle.macOS` with your actual cert name (`security find-identity -v -p codesigning`).
2. Generate a Tauri updater keypair: `npm run tauri signer generate -- -w ~/.tauri/aura.key`, and paste the public key into `tauri.conf.json` → `plugins.updater.pubkey`.
3. Replace the placeholder update endpoint in `tauri.conf.json` → `plugins.updater.endpoints` with your real CDN URL hosting `latest.json`.

The CI workflow at `.github/workflows/` runs the unsigned build on every push; the release workflow is `workflow_dispatch`-triggered and expects the secrets above to be configured in the GitHub repo settings.

## Starter projects

Aura ships with four bundled starter projects so you have something audible to open on day one. They live in two places:

- `examples/*.aura` — readable copies at the repo root for inspection and version control.
- `src-tauri/resources/examples/*.aura` — the canonical copies bundled with the application via `tauri.conf.json` → `bundle.resources`. These are what the running app opens.

Both copies are produced by `scripts/build-starters.ts` (run with `npx tsx scripts/build-starters.ts`). The script constructs each `ProjectIR`, validates it against `ProjectIRSchema`, then writes a zip containing `project.json`.

The four starters:

| Slug | Tempo | Key | Tracks |
| --- | --- | --- | --- |
| `lo-fi-loop` | 78 | F minor | Drums, Keys (saturate) |
| `boom-bap` | 90 | C minor | Drums, Bass, Keys |
| `ambient-pad` | 70 | D minor | Pad (reverb), Texture (chorus) |
| `techno-sketch` | 128 | A minor | Drums (pump comp), Bass, Stab |

Open them from the onboarding flow's last step. Until a File → Open menu lands, the Settings panel will expose a "Load .aura" picker to open any starter (or any other `.aura` file) outside onboarding. Unzip a `.aura` to inspect the raw `project.json`.

## Cross-references

- [`docs/research/scaffolding-notes.md`](research/scaffolding-notes.md) — every deviation from the original plan, with rationale. Read this if any setup step behaves differently than this guide promises.
- [`docs/architecture.md`](architecture.md) — system design, IR, SPV, agent loop.
- [`docs/roadmap.md`](roadmap.md) — what's coming next.
- [`docs/superpowers/specs/2026-05-15-aura-design.md`](superpowers/specs/2026-05-15-aura-design.md) — the original design spec.
