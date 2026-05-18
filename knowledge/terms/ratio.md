---
id: ratio
title: Compressor ratio
tags: [term, dynamics, compression, vocabulary]
synonyms: [ratio, compression-amount, squash, glue, limiting, gentle-comp, hard-comp, soft-comp, brick-wall]
intent: explain-term
related: [compression-basics, threshold, attack-time, release-time]
spv: []
---

## What producers mean
Ratio is how hard the compressor clamps down once signal crosses the threshold. 2:1 means for every 2 dB over the threshold, only 1 dB comes out — gentle. 10:1 is aggressive, basically holding the signal down. ∞:1 is limiting (a brick wall). "More ratio" = more squash; "back off the ratio" = gentler, more transparent.

## Practical ranges
- Glue / bus compression: 1.5:1 to 2:1, 1-3 dB GR
- Vocal leveling: 2:1 to 4:1, 3-6 dB GR
- Drum punch / parallel: 4:1 to 8:1, 6-10 dB GR (parallel goes harder)
- Aggressive control / pumping: 8:1 to 20:1
- Limiting / peak control: 10:1 to ∞:1

## How it shows up in Live 12 stock devices
- Compressor: Ratio knob, 1:1 to inf:1; has Feedforward/Feedback modes and a Knee control
- Glue Compressor: Ratio steps 1.5, 2, 4, 10, 20, 100, modeled on SSL bus comp
- Multiband Dynamics: per-band above/below ratios
- Limiter: effectively ∞:1, only Ceiling and Gain exposed

## Common usage patterns
- Bus glue: Glue Compressor at 2:1 or 4:1, slow attack, auto release, 1-2 dB GR
- Vocal smoothing: Compressor 3:1, fast-ish attack, 4-6 dB GR
- Drum smash (parallel): 10:1, fastest attack, blend wet under dry
- Master limiting: Limiter on master, ceiling -1.0 dBFS, gain to taste

## When the user says…
- "gentle" / "transparent" / "just touching it" → 1.5:1 to 2:1
- "squash it" / "smash" / "pump" → 8:1 or higher
- "glue the bus" / "tighten" → 2:1 to 4:1 with 1-3 dB GR
- "limit it" / "brick wall" / "catch peaks" → use Limiter (∞:1), not Compressor
- "more compression" → usually means lower threshold first, then ratio
