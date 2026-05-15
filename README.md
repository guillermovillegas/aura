# Aura

A natural-language music production app for intermediate bedroom producers.

You hum, sing, beatbox, or describe — Aura captures it as a real instrument part, quantized in key, on the grid. You direct; the AI engineers. Built around a Semantic Production Vocabulary that translates musician language ("bounce," "grit," "warm") into specific DSP actions.

## Status

Pre-MVP. Currently in design/brainstorming.

## Decisions locked in so far

- **Target user**: intermediate bedroom producers (DAW-fluent, want technical work abstracted)
- **No full-song generation** — instrument-capture and creative repositioning instead
- **Platform**: Mac-only (Apple Silicon) for v1
- **Audio engine**: Strudel as the underlying engine (open-core, AGPL)
- **Plugin hosting**: built-in sounds only for MVP, AU/VST3 deferred
- **Stack**: Tauri 2.0 (Rust + WKWebView) + React + TypeScript + Strudel + Claude (BYOK) + local Whisper (via whisper-rs)
- **Workspace layout**: Ableton-style (timeline-dominant, full-width mixer, chat docked right)

## V1 must-haves

1. Voice/audio capture → MIDI (hum, sing, beatbox)
2. Text → synth patches and FX chains (Semantic Production Vocabulary)
3. Smart sample library (local index + Freesound, CLAP-tagged)
4. DAW UI: tracks, clips, mixer, transport, export

## Folder map

- `docs/research/` — background research reports
- `docs/superpowers/specs/` — design specs from brainstorming sessions
- `docs/superpowers/plans/` — implementation plans (created after spec approval)
