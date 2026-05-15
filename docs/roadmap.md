# Roadmap

What's shipping in v1, what's coming in v1.1, and the longer-term direction. Pulled from the design spec ([`docs/superpowers/specs/2026-05-15-aura-design.md`](superpowers/specs/2026-05-15-aura-design.md) §15) plus what we've actually landed.

## v1 — in scope (done on `master`)

All seven planned subsystems are merged and passing tests (69 TS, 8 Rust):

- **Foundation.** Tauri 2.0 + React 19 + Vite + TypeScript strict. Tailwind + shadcn primitives + Framer Motion + Zustand + Zod.
- **Capture.** Mic recorder, Aubio-style onset, voice-kind classifier, Basic Pitch integration (model load is graceful when missing), quantize + key-snap, routed clip insertion.
- **Synth + FX.** Strudel orbits per track, `subtractive` synth, `drumKit` sampler, 11 FX types (`eq`, `comp`, `saturate`, `reverb`, `delay`, `filter`, `distort`, `chorus`, `pitch`, `transient`, `spread`), enable/disable per slot.
- **Sample library.** SQLite + sqlite-vec schema, Symphonia decode, BPM + key estimation, file-hash dedupe, filename LIKE search. CLAP embedding path is stubbed.
- **Agent + SPV.** Multi-turn Anthropic loop in Rust with prompt cache, 21 seeded SPV entries, Zod-validated tool calls, undo action stack rendered as chat pills.
- **Project I/O.** `.aura` save/load (IR JSON + audio refs), MIDI export. WAV stem export is wired but inert in v1 (see [Known v1 limitations](#known-v1-limitations)).
- **Polish.** Persisted settings, Keychain bridge for the Anthropic key, Settings modal, 3-step onboarding wizard, top-level error boundary, auto-updater check-on-launch, macOS signing + notarization config, GitHub Actions CI + release workflow.

## v1 — still needed before public launch

These are the gates between current `master` and a v0.1.0 tag.

- **Basic Pitch ONNX model** dropped at `src-tauri/resources/models/basic-pitch.onnx`. Without it, melodic capture returns empty notes. (See [`docs/setup.md`](setup.md).)
- **CLAP audio encoder ONNX** at `src-tauri/resources/models/clap-audio.onnx`, plus restoring the inference code path in `src-tauri/src/dsp/clap.rs`. Until then, sample search is filename-only.
- **Drum kit WAVs** under `public/assets/909/` and `public/assets/808/` (`bd`, `sd`, `hh`, `oh`, `cp`). Until then, drum tracks are silent.
- **Apple Developer ID signing.** The `signingIdentity` in `tauri.conf.json` is a placeholder; needs to be replaced with the real cert name. Tauri updater keypair needs to be generated and the public key pasted into `plugins.updater.pubkey`. Update endpoint needs to point at a real CDN.
- **Closed beta with real users.** The spec calls for ~10 producers, 2 weeks. Soft signals: voice interactions feel natural, captured parts feel intended, FX changes match what was asked for.

## Known v1 limitations

These are intentional cuts, documented to set expectations.

- **WAV stem export is inert.** `@strudel/core@1.2.6` does not export `renderPattern` or `getAudio`. The pipeline throws a clear error; MIDI export works. Tracking for v1.1.
- **Code mode is hidden.** The IR → Strudel transpiler works; the reverse parser is not hardened. The Code tab is gated behind a setting.
- **Synth engines.** Only `subtractive` and `drumKit` in v1. FM and the pitched sampler are v1.1.
- **No plugin hosting.** AU/VST3 is v1.1.
- **Updater UX is rough.** Check-on-launch uses a native `confirm()` — acceptable for v0.1 but flagged for a redesign.

## v1.1

Themes:

- **AU plugin hosting.** Swift sidecar process that hosts AU plugins and bridges to the WebView via IPC. This is the most user-requested missing piece and the highest-leverage v1.1 work.
- **FM and pitched sampler engines.** Both already mapped in the IR's discriminated union; just need the Strudel synthdef + UI panels.
- **Code mode prominence.** Once the reverse parser is solid, surface the Code tab without the hidden setting. Decision deferred to v1.1 based on beta feedback per the spec.
- **Cross-platform.** Windows and Linux via a JUCE-backed audio engine instead of (or alongside) Strudel. Open question: keep Strudel and accept WebAudio on those platforms, or move to JUCE everywhere for parity.
- **True CLAP text-encoder for semantic sample search.** v1 has the audio-side stub; v1.1 adds the matching text encoder so "sounds like a granular pad" matches by embedding, not filename.
- **Strudel offline render API.** Either upgrade to a Strudel release that exposes one or implement an in-house renderer walking the IR through `OfflineAudioContext`. Unlocks WAV stem export.
- **SPV expansion.** Target 100+ entries. v1 ships 21. Curation is ongoing product work — likely community contributions in v2.
- **Cloud sync.** Optional; project files stay local-first, but `.aura` mirroring across devices for users who opt in.

## v2 and commercial

- **Subscription tier.** $15–25/month for a managed Anthropic key (no BYOK required), cloud sample storage, premium sample packs. Single-tier or tiered TBD post-beta.
- **One-time purchase.** ~$149 for the base app forever with BYOK and no cloud features.
- **Mobile companion.** Probably not a full DAW — closer to a capture-and-send sketchpad that syncs to the desktop project.
- **Plugin store integration.** Once AU hosting is solid, a curated marketplace of patches and FX chains keyed by SPV entries (e.g., "warm bass" → here are three blessed Diva patches).

## Things explicitly off the roadmap

From the spec's non-goals, restated so they don't drift back in:

- **No full-song generation.** Generation is allowed only for parts the user explicitly delegates (chords, bass) attached to a single track.
- **No real-time stem cloud generation.** All audio is local synthesis, local samples, or the user's captured audio.
- **No teaching / tutorial mode.** Aura assumes basic DAW literacy.

## How decisions get made

Roadmap items are not promises. The order is driven by:

1. **Beta signal.** What real users actually hit when they sit down with v1.
2. **SPV growth.** Anything that increases the leverage of the vocabulary (more entries, better context disambiguation, multi-target effects) wins over feature breadth.
3. **Engine fidelity.** If a sound goal can't be reached today (e.g., a particular saturation character), engine work jumps ahead of UI work.

If you're filing a feature request, framing it as "I tried to do X with v1 and ended up doing Y in my other DAW because Aura couldn't…" is the most useful shape.
