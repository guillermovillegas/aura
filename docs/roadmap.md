# Roadmap

What's shipping in v1, what's coming in v1.1, and where we're not going in
v1 (with reasons). Pulled from the current spec
([`superpowers/specs/2026-05-15-aura-ableton-companion-design.md`](superpowers/specs/2026-05-15-aura-ableton-companion-design.md))
plus what's landed on `master`.

The pre-pivot standalone Aura (Strudel-based DAW) is preserved on branch
`standalone-v0`. If the Ableton companion fails to validate, the
standalone is a real fallback. We're not actively maintaining it.

## v1 status — what's done

**Sprint 1 — companion foundation** (`master` HEAD around `c942d0b`):

- Companion app shell (Tauri + React) with chat panel, sample browser,
  Settings, Onboarding, Whisper-backed voice mic in the composer.
- OSC client (Rust `rosc` + TS bridge) sending `/aura/*` to
  `127.0.0.1:8765`. Round-trip verified against `scripts/osc-echo.ts`.
- 10-tool LOM surface (`setTempo`, `setKey`, `createMidi/AudioTrack`,
  `selectTrack`, `loadDevice`, `setDeviceParam`, `setMixer`, `applySpv`,
  `findSample`, `dropSample`).
- 6 Semantic Production Vocabulary entries mapped to Ableton stock
  devices as a vertical slice: `warm@bass`, `warm@vocal`, `punchy@drums`,
  `wide@*`, `shimmery@synth`, `lo-fi@*`.
- Producer Pal vendored under `max-device/upstream/` (GPL-3.0-or-later).
- Whisper local transcription (whisper-rs), graceful when model missing.
- Local sample library (SQLite + sqlite-vec + filename search + CLAP path).
- Anthropic agent loop with prompt cache + per-action undo pills.
- Telemetry adapter (opt-in, vendor-neutral, default Noop).
- CI, license, signing config, auto-updater config.

**Sprint 2 — agent side complete** (`master` HEAD `b02ffdc`):

- `aura-dispatch.js` + `live-api-helper.js` — V8 inside Aura.amxd
  dispatches OSC to LiveAPI. Handles setTempo, setKey (using Live 12's
  root_note + scale_name), create tracks, insert_device for native FX
  with browser.load_item fallback for M4L devices, setDeviceParam,
  setMixer, dropSample. Unit-tested via a vm-loaded fake LiveAPI.
- `probe-params.js` — Max-side parameter probe.
  Companion-side `read_param_probe` Tauri command reads the dumped JSON
  the patcher writes to `~/Music/Ableton/aura-probe.json`.
- `device-params.ts` typed accessor with hard-coded fallback the probe
  supersedes once run.
- First-run `.amxd` installer copies Aura.amxd into the User Library at
  `~/Music/Ableton/User Library/Presets/Audio Effects/Max Audio Effect/`.
- Sample-browser pick wires through `/aura/dropSample`.
- Whisper voice-to-chat rewired against the new companion shape.

## v1 — still needed before public launch

Gating items between current `master` and a v0.1.0 tag.

### User actions

- **Open Producer Pal in Max for Live 12 Suite**, save as
  `max-device/Aura.amxd`. Strip its UI block. Add the OSC chain
  `[udpreceive 8765] → [OSC-route /aura] → [deferlow] →
  [v8 aura-dispatch.js]` and save.
- **Install CNMAT `odot`** via Max's Package Manager — required for OSC
  parsing inside the patcher.
- **Live smoke (Sprint 2 Task 9):** chat "set tempo to 78" → Live
  tempo actually changes. Capture failures, iterate.
- **Drop your ONNX models** (optional, for full feature parity):
  - Basic Pitch → `src-tauri/resources/models/basic-pitch.onnx`
  - LAION-CLAP → `src-tauri/resources/models/clap-audio.onnx`
    (CC BY-NC 4.0 — swap before any paid release)
  - Whisper → `src-tauri/resources/models/whisper-base.en.bin`
- **Apple Developer cert + Tauri signing key** for the release script.
- **Replace `aura.example.com` update endpoint** with a real CDN URL.

### Agent-doable post-Sprint-2 followups

- ~~Expand SPV mapping from 6 to ~30 entries.~~ **Done + exceeded:** the SPV
  is now 76 vocabulary entries with 40 hand-curated device-chain mappings;
  any of the remaining words resolve via a generic fxType→stock-device
  fallback (`synthesizeFromEntry` in `src/ableton/spv-mapping.ts`). Param
  strings were reconciled against the real Live 12 LOM reference.
- ~~LOM-level undo via Live's own undo stack (`live_set.tap_undo()`).~~
  **Done:** `undoLastLiveAction` / `/aura/tapUndo`, surfaced as per-action
  undo pills (read-only tool calls excluded).
- **Composition (done since this list was written):** `writeChordProgression`
  (voice-led progressions), the cross-track composer (`composeFullArrangement`
  with genre swing + metric velocity accents + chord-aware lead), and 31
  production recipes.
- **Sprint 3 capture flow.** Max records into a `[record~]` buffer,
  ships the WAV to the companion, Basic Pitch transcribes, MIDI clip
  writes back into Live. This is the "hum a bassline, get a MIDI clip"
  feature the original spec leads with.

## v1.1 — planned

- **Curated preset library for Live's stock synths.** When the user
  says "fat detuned saw lead," Aura loads Wavetable + applies a
  hand-curated patch from a tagged bank of 100+ presets. Faster,
  cheaper, more deterministic than generative sample APIs. Lands
  *before* generation.
- **Capture pipeline polish.** Voice-kind classifier, key-snap from
  hummed input, real round-trip into a MIDI clip on the selected
  track.
- **Magic-Fit equivalent.** When the user drops a sample, auto-match
  it to the session's key and tempo via Aura's existing BPM + key
  analysis.
- **Cross-DAW via Ableton Link + virtual MIDI.** For Live Standard /
  Intro users (no M4L) and to start sketching a Logic / FL path.
- **Live 12 MIDI Transform / Generate hooks.** If Ableton exposes the
  new arpeggiator / Euclidean / scale-aware tools via LOM, surface
  them through the SPV ("make this rhythm more euclidean,"
  "diatonic voicing").
- **True CLAP text-encoder for semantic sample search.** v1 indexes
  with audio-side embeddings; v1.1 adds the matching text encoder so
  "sounds like a granular pad" matches by embedding, not filename.

## v1.2+ — generation, finally

Sample / one-shot generation is intentionally **not** in v1 or v1.1.
Live 12 Suite already ships Wavetable, Operator, Analog, Drift,
Sampler, Simpler, plus ~30 stock effects. The SPV + that palette covers
roughly 80% of "make this sound like X" requests. Generation has worse
latency, real cost, and license complications; we don't lead with it.

When we do add generation (v1.2 territory), the order of integration:

1. **Stable Audio Open** (Stability AI, open weights, self-hostable) —
   best fit for one-shot sample generation. Generate, save WAV, drop
   into Live as audio clip. Stability Community License is
   commercial-OK up to specific revenue thresholds.
2. **Loudly Music API** — paid, includes stem extraction. Useful when
   the user wants a single instrument lifted from a generated track.
3. **Lyria 2 / Lyria 3** (Google Cloud, public, ~$0.06/30s) for
   higher-quality structured generation when the user has cloud
   features enabled.

**Tools to add** when generation lands:

- `generateSample(prompt, durationSec, style?)` — calls the chosen
  backend, drops the result into the sample folder, optionally
  triggers `/aura/dropSample` into the selected Live track.
- `generateFromReference(audioPath, prompt)` — Stable Audio inpainting
  or Loudly with a reference sample.

**UX guardrails:**

- Never auto-fire generation. Confirm with the user, surface the cost
  (~$0.03 per generation via Stable Audio), and only offer generation
  when sample search returns zero matches *or* when the user
  explicitly asks "generate me…".
- Chat tells the user *why* it's choosing generation over a
  stock-device mapping or a sample lookup, so the SPV reasoning stays
  auditable.

**Licensing reality check before any paid release:**

- LAION-CLAP audio encoder is **CC BY-NC 4.0** — must be swapped for a
  commercial encoder if Aura is monetized.
- Stable Audio Open's commercial threshold requires explicit acceptance.
- Producer Pal fork stays **GPL-3** → the Max device is GPL but the
  companion stays MIT thanks to the OSC API boundary.

## v2 / commercial

- Subscription tier with managed Anthropic key (no BYOK requirement).
- Cloud sample sync.
- Mobile companion (capture-only iOS app that syncs into Live via
  Ableton Link + the desktop companion).
- Plugin / preset marketplace integration (LANDR, Splice, Output) once
  partner APIs open.
- Managed signing + auto-update endpoints (replace
  `aura.example.com` placeholder).

## Explicit non-goals for v1 + v1.1

- **Standalone Aura that doesn't need Ableton.** Branch `standalone-v0`
  is archived, not maintained.
- **Full-song generation** (Suno, Udio, full-track Lyria). Aura's
  premise — the user is the author, the AI is the engineer — doesn't
  support this.
- **VST / AU plugin hosting in the companion.** Live already does it.
  Our job is to direct Live's hosting, not duplicate it.
- **Cross-platform companion outside Mac.** v1 is Mac-only. Windows
  pickup in v1.1 if Live 12 Suite users ask for it.

## Known v1 limitations

- Whisper / Basic Pitch / CLAP models are not bundled — graceful
  fallbacks in place; full feature parity requires dropping the files.
- SPV param strings have been reconciled against the Live 12 LOM reference
  but only a subset has been smoke-tested in a live Suite session; a few
  device-specific param names (flagged with TODO in `spv-mapping.ts`) still
  want a real-Live confirmation pass via `introspectDevice`.
- Sprint 2 Task 9 (live smoke) has not been run yet; first real
  end-to-end "chat changes Live" test is pending the user's Max
  patcher work. Several newer LOM writers (clip automation envelopes,
  per-note probability, scene/transport, audio-clip warp) are coded against
  the documented LiveAPI but await this same live validation.
- The `.amxd` placeholder in `src-tauri/max-device/` is checked in to
  satisfy Tauri's resource glob; the real binary replaces it after the
  user builds the device in Max.

## How decisions get made

Roadmap items are not promises. The order is driven by:

1. **Beta signal.** What real users actually hit when they sit down
   with v1.
2. **SPV growth.** Anything that increases the leverage of the
   vocabulary (more entries, better context disambiguation,
   multi-target effects) wins over feature breadth.
3. **Live-side leverage.** If something can be done with Live's
   existing devices, we do that before reaching for generation or
   third-party APIs.

If you're filing a feature request, framing it as "I tried to do X
with v1 and ended up doing Y in my other DAW because Aura couldn't…"
is the most useful shape.
