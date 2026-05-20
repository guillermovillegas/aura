# Aura docs

Navigation index for everything under `docs/`. The root [`README.md`](../README.md)
is the elevator pitch + quick-start; this index is the map for everything
beneath it.

## Top-level docs

| Doc | Purpose |
|---|---|
| [`architecture.md`](architecture.md) | How Aura is put together — process model, IPC, IR, capture pipeline, agent loop, design rationale. The implementation view of the design spec. |
| [`roadmap.md`](roadmap.md) | What's in v1, what's coming in v1.1, what we're explicitly not doing. Sourced from the current spec + what's on `master`. |
| [`setup.md`](setup.md) | First-time dev setup. System requirements, optional model downloads, drum-kit attribution, signing prerequisites. |

## `research/` — investigation notes

Time-boxed research sessions and prior-art audits. These are reference
material the rest of the docs link back into; they are not promises.

| Doc | Date | Description |
|---|---|---|
| [`research/musical-compatibility-layer.md`](research/musical-compatibility-layer.md) | 2026-05-18 | Prior-art survey + v1 sketch for ranking samples/presets/patterns by musical fit to the current session, not just lexical tag match. |
| [`research/scaffolding-notes.md`](research/scaffolding-notes.md) | 2026-05-15 | Historical record of every deviation made during the initial Tauri/React/TS scaffolding (Tasks 1–3). |
| [`research/splice-catalog-access.md`](research/splice-catalog-access.md) | 2026-05-18 | Findings on programmatic Splice catalog access via the undocumented public GraphQL endpoint. |
| [`research/spv-notes.md`](research/spv-notes.md) | 2026-05-15 | Categories added when growing the Semantic Production Vocabulary from 21 to 76 entries; non-obvious design choices behind specific mappings. |
| [`research/youtube-production-channels.md`](research/youtube-production-channels.md) | 2026-05-18 | Curated audit of ~40 high-signal YouTube channels for the production-knowledge corpus. |
| [`research/youtube-transcript-blocker.md`](research/youtube-transcript-blocker.md) | 2026-05-18 | Current blocker for the YouTube transcript pipeline + unblock path. |

## `debug/` — incident logs

Live debugging journals. Append, never rewrite.

| Doc | Date | Description |
|---|---|---|
| [`debug/black-screen-attempts.md`](debug/black-screen-attempts.md) | 2026-05-18 | Live log of attempts to fix the Tauri window booting fully black on first launch. |

## `superpowers/plans/` — implementation plans

Plans executed via the `superpowers:executing-plans` /
`superpowers:subagent-driven-development` skills. Each is a sequenced
checkbox list with verification gates. Plans are followed task-by-task
and are normally retired (or appended to) after sprint completion.

| Plan | Date | Description |
|---|---|---|
| [`superpowers/plans/2026-05-15-aura-foundation.md`](superpowers/plans/2026-05-15-aura-foundation.md) | 2026-05-15 | Tauri 2.0 + React + TS shell with one playable Strudel track, chat → Claude → IR mutation end-to-end. |
| [`superpowers/plans/2026-05-15-aura-capture.md`](superpowers/plans/2026-05-15-aura-capture.md) | 2026-05-15 | Click-to-arm mic → onset/pitch/voice-kind analysis → quantized routed MIDI clip. |
| [`superpowers/plans/2026-05-15-aura-synth-fx.md`](superpowers/plans/2026-05-15-aura-synth-fx.md) | 2026-05-15 | Subtractive synth + drum kit + v1 FX modules wired through Strudel orbits with rack UI. |
| [`superpowers/plans/2026-05-15-aura-sample-library.md`](superpowers/plans/2026-05-15-aura-sample-library.md) | 2026-05-15 | Local sample folder indexer + CLAP embeddings + sqlite-vec similarity search + Freesound client. |
| [`superpowers/plans/2026-05-15-aura-agent-spv.md`](superpowers/plans/2026-05-15-aura-agent-spv.md) | 2026-05-15 | Full LLM tool surface, Semantic Production Vocabulary lookup, prompt caching, action stack. |
| [`superpowers/plans/2026-05-15-aura-project-io.md`](superpowers/plans/2026-05-15-aura-project-io.md) | 2026-05-15 | `.aura` project save/load, WAV stem export via OfflineAudioContext, SMF MIDI export. |
| [`superpowers/plans/2026-05-15-aura-polish-packaging.md`](superpowers/plans/2026-05-15-aura-polish-packaging.md) | 2026-05-15 | Code-signed notarized `.dmg`, auto-update, Settings UI, BYOK key, onboarding, error boundary. |
| [`superpowers/plans/2026-05-15-aura-ableton-foundation.md`](superpowers/plans/2026-05-15-aura-ableton-foundation.md) | 2026-05-15 | Ableton-companion pivot Sprint 1: DAW chrome removed, OSC tool surface, `Aura.amxd` stub. |
| [`superpowers/plans/2026-05-15-aura-ableton-sprint2.md`](superpowers/plans/2026-05-15-aura-ableton-sprint2.md) | 2026-05-15 | Ableton-companion Sprint 2: real Max device receiving OSC, LiveAPI dispatch, end-to-end chat → Live mutation. |
| [`superpowers/plans/2026-05-18-aura-compatibility-mesh-v1.md`](superpowers/plans/2026-05-18-aura-compatibility-mesh-v1.md) | 2026-05-18 | Score sample/preset/pattern suggestions by session-musical-fit and surface reasons + override controls. |
| [`superpowers/plans/2026-05-18-aura-music-knowledge-rag.md`](superpowers/plans/2026-05-18-aura-music-knowledge-rag.md) | 2026-05-18 | Markdown knowledge corpus + SQLite FTS5 hybrid auto-RAG for producer vocabulary grounding. |
| [`superpowers/plans/2026-05-18-aura-proactive-agent.md`](superpowers/plans/2026-05-18-aura-proactive-agent.md) | 2026-05-18 | Move agent from passive scaffolding to active composing; expand tool surface for LOM ops. |

## `superpowers/specs/` — design specs

Higher-level product/architecture specs that plans implement against.

| Spec | Date | Description |
|---|---|---|
| [`superpowers/specs/2026-05-15-aura-design.md`](superpowers/specs/2026-05-15-aura-design.md) | 2026-05-15 | Original standalone Aura design (pre-Ableton pivot). Archived on branch `standalone-v0`. |
| [`superpowers/specs/2026-05-15-aura-ableton-companion-design.md`](superpowers/specs/2026-05-15-aura-ableton-companion-design.md) | 2026-05-15 | Current design — Ableton companion app. Supersedes the standalone spec. |

## Related

- [`../knowledge/README.md`](../knowledge/README.md) — producer-vocabulary corpus
  consumed by the agent's auto-RAG.
- [`../CONTRIBUTING.md`](../CONTRIBUTING.md) — contributor workflow.
- [`../SECURITY.md`](../SECURITY.md) — vulnerability disclosure.
