---
id: mastering-chain-anatomy
title: Mastering chain anatomy — generic order and rationale
tags: [engineering, mastering, signal-flow, chain]
synonyms: [mastering-anatomy, mastering-order, generic-master-chain, master-bus-chain]
intent: shape-engineering
related: [mastering-chain, loudness-targets, headroom-and-leveling, compression-strategies]
spv: []
---

## Canonical order
1. Input trim (Utility) — set headroom so the chain receives -6 dBFS peaks.
2. Corrective EQ — narrow cuts to fix the mix's tonal problems. Surgical, not creative.
3. Tape / saturation (optional) — gentle harmonic excitation, soft transient rounding.
4. Multiband compression — band-specific dynamics; tame the low end or de-harsh the highs.
5. Glue compression — slow, low-ratio bus comp that locks the mix together.
6. Tonal EQ — broad shelves and bells for color (air shelf, low-end tilt).
7. Stereo imaging (optional) — M/S widening above 200 Hz, never on the lows.
8. Limiter — final loudness lift and true-peak ceiling.
9. Output trim / dither (optional) — bit-depth reduction handled at render.

## Why this order
Corrective EQ first because every downstream processor responds to the spectrum it sees. If 250 Hz is too loud, the multiband comp wastes its low-mid band attenuating that, and the limiter pumps on the mud. Multiband before glue so the glue comp sees an already-balanced spectrum. Tonal EQ after dynamics so the shelf moves are not undone by compression. Limiter last, always — nothing follows the limiter except output.

## Alternate orderings and when to use them
- Saturation early (before corrective EQ): when you want the saturation to imprint on every downstream process, including the EQ moves. Useful for lo-fi and analog-flavored masters.
- Glue before multiband: when the mix needs to "feel together" before band-specific tweaks. Less common because multiband can fight glue.
- No multiband: if the mix is balanced, skip it. Multiband on a clean mix introduces phase smear.

## Gain matching at each stage
Every stage should be loudness-matched to its bypassed state during decision-making. Drag the output knob down (or use the processor's auto-gain) until bypass / engage have the same perceived loudness. Otherwise you are choosing "louder is better" instead of "better."

## Common Live 12 stack
- Utility (-3 to -6 dB)
- EQ Eight (corrective: 2-3 narrow cuts)
- Saturator (Soft Sine drive 2-4, dry/wet 30%)
- Multiband Dynamics (low band tame, high band de-harsh)
- Glue Compressor (2:1, 1-2 dB GR, slow attack)
- EQ Eight (tonal: HP at 25 Hz, high-shelf +1 dB at 10 kHz)
- Limiter (-1.0 dBTP ceiling, true-peak on)

## Common errors
- Limiter as the only chain element: no glue, no tonal work; just loudness.
- Aggressive multiband on a balanced mix: introduces audible artifacts.
- Saturation after the limiter: distorts the clipping ceiling.
