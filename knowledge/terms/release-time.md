---
id: release-time
title: Release time
tags: [term, dynamics, compression, vocabulary]
synonyms: [release, release-time, fast-release, slow-release, recovery, pump, breathe, decay-comp, hold]
intent: explain-term
related: [compression-basics, attack-time, ratio]
spv: []
---

## What producers mean
Release is how quickly the compressor lets go after the signal drops below threshold. Fast release = the comp recovers between transients (can pump or breathe with the track). Slow release = it stays clamped, smoothing everything. "Faster release" = more movement, more pump, often louder feel. "Slower release" = glued, even, less audible.

## Practical ranges
- Very fast (pump/disco bus, parallel): 10-50 ms
- Fast (vocal energy, drum bus pump): 50-150 ms
- Medium (general leveling, "musical"): 150-300 ms
- Slow (transparent leveling, mastering): 300-1000 ms
- Auto / program-dependent: when in doubt, use Auto

## How it shows up in Live 12 stock devices
- Compressor: Release 1 ms to 3 s, with an Auto toggle (program-dependent)
- Glue Compressor: Release stepped — 0.1, 0.2, 0.4, 0.6, 0.8, 1.2 s, plus Auto
- Multiband Dynamics: per-band release
- Gate: Release controls how fast the gate closes (also Hold)
- Limiter: Release knob 1 ms to 1 s, plus Auto

## Common usage patterns
- Bus glue with movement: Glue Comp, Auto release or 0.4 s
- Drum bus pump: fast release ~50 ms, hear it breathe with the kick
- Vocal smoothing: 100-200 ms or Auto
- Avoid distortion on bass: slow the release to 250+ ms so each cycle isn't modulated
- Master limiter: 50-100 ms or Auto to avoid pumping

## When the user says…
- "more pump" / "more movement" / "breathe with the track" → faster release
- "smoother" / "more glued" / "transparent" → slower release or Auto
- "it's distorting the bass" → slow the release
- "release the comp faster" / "let it go" → faster release
- "tighter" → can mean faster release OR faster attack — check context
