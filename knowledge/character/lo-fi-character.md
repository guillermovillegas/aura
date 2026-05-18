---
id: lo-fi-character
title: Lo-Fi / Dusty / Degraded Character
tags: [character, lofi, degradation, bitcrush, vinyl]
synonyms: [lo-fi, lofi, dusty, broken, degraded, crunchy, gritty-tape, vinyl, sampled, sp-1200, mpc, old, chopped]
intent: shape-character
related: [warm-vintage, aggressive-distorted, dark-muffled]
spv: [lofi@drums, dusty@sample, vinyl@piano, broken@beat, degraded@vocal]
---

## What producers mean
The user wants audible degradation as a feature — bit reduction, sample-rate aliasing, vinyl crackle, tape wow/flutter, narrow bandwidth. The artifacts ARE the aesthetic. This differs from `warm-vintage` (which hides the processing) and `aggressive-distorted` (which is loud and harmonic-heavy). Lo-fi sits low-volume, dusty, slightly broken.

## How to achieve it in Live 12 stock devices
- Vinyl Distortion: Tracing Model drive 20–40%, Crackle density 30–60%, volume to taste. The single most "lo-fi" stock device.
- Redux (bit/sample-rate reducer, stock): bit depth 8–12, downsample 4–8x for SP-1200 vibe; bit depth 4–6 for more obvious crush.
- Erosion: mode=Noise, frequency 1–4 kHz, width narrow, amount 20–40% — adds the "broken sampler" hiss.
- EQ Eight: band-pass behavior — high-pass at 80–120 Hz AND low-pass at 6–10 kHz to narrow the bandwidth like an old sampler.
- Saturator: type=Analog Clip, drive 8–15 dB, then a low-pass after — emulates tape head saturation hitting the ceiling.
- Chorus-Ensemble: type=Vibrato, rate slow (0.3–1 Hz), amount 8–15% for tape wow/flutter pitch drift.
- Optional: Cabinet with small speaker, mic far, mix 100% — emulates "speaker in another room" telephone-y character.

## When to use
Hip-hop beats, lo-fi house, chillhop, indie productions, any time the user references SP-1200, MPC60, J Dilla, Madlib, or says "sounds too clean / too HD".

## When NOT to use
If the user wants "vintage warmth" without the artifacts — use `warm-vintage`. If they want loud and gnarly — use `aggressive-distorted`. Don't lo-fi a lead vocal unless explicitly asked; it tanks intelligibility.
