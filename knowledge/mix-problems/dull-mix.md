---
id: dull-mix
title: Dull mix
tags: [mix-problem, top-end, brightness, diagnostic]
synonyms: [dull, dark, lifeless top, no air, muffled, blanket on top, no sparkle, no shimmer, no presence, sounds covered, no high end]
intent: diagnose-fix
related: [muddy-mix, harsh-mix, bright-air, brightness-air]
spv: []
---

## What producers mean
A "dull" mix lacks energy above ~8 kHz — the "air band". Cymbals don't shimmer, vocals sit behind everything, the mix sounds like it's playing through a closed door. Distinct from "muddy" (low-mid buildup) and "muffled" (severe rolloff starting at 3 kHz). Often caused by over-aggressive low-pass filtering during cleanup, dark-sounding samples, mics that roll off above 10 kHz, or compression with too-slow attack flattening transients. Reference against a polished track in the genre — if your top-end energy is visibly lower on a spectrum analyzer above 8 kHz, you're dull.

## Diagnostic check
- Pink-noise reference: route a polished reference and your mix through **Spectrum** (Live's analyzer). Compare 8 kHz–18 kHz region — dull mixes show 4–8 dB less energy.
- Solo cymbals/hats. Do they sound bright in isolation but disappear in the full mix? Could be masking from vocals/synths in 4–8 kHz region.
- Bypass any low-pass filters or de-essers — if the mix instantly opens up, processing is over-aggressive.
- Check transients: bypass mastering compression/limiting and listen for snare/hi-hat attack. Slow-attack compression eats top-end snap.
- A/B with EQ Eight high-shelf +3 dB above 10 kHz on the master. If that lift sounds like "yes, finally" rather than "now it's harsh", the mix was dull.

## Live 12 stock-device fix recipe
1. Find the cause first — don't just shelf-boost the master.
2. On individual bright sources (hats, cymbals, vocal): `loadDevice` **EQ Eight**, high-shelf **+2 to +4 dB at 10–12 kHz**, gentle Q (0.5–0.7). Avoid stacking shelves; one well-placed shelf per source.
3. Vocal air: **EQ Eight** bell **+3 dB at 12 kHz**, Q **0.7**. Or use **Multiband Dynamics** with upward expansion on the 8–16 kHz band, 1–2 dB lift on quieter passages only.
4. Replace dull samples — if the hi-hat sample is fundamentally dark, no EQ will rescue it. Use `loadDevice` Drum Buss with Transients **+15%** to restore attack on dark drum samples.
5. Add controlled harmonic top via **Saturator** Soft Sine, Drive **2–3 dB** on a vocal or hat bus — generates new harmonics above the existing top end.
6. Check mastering chain for over-limiting — back off **Limiter** ceiling/gain by 1–2 dB; aggressive limiting flattens transients and dulls perceived top.
7. Master bus polish only AFTER source fixes: **EQ Eight** high-shelf **+1.5 dB at 12 kHz** with Q **0.5** — gentle, broad.
8. A/B at matched loudness against the reference. If your top now matches, stop.

## Common root causes
- Too-slow attack times on compressors flattening transients (especially drum bus).
- Heavy low-pass filtering during noise cleanup.
- Dark sample library (hi-hats from a "warm" pack, mics that roll off early).
- De-esser threshold set too low, taking down brilliance with sibilance.
- Over-limiting on the master crushing transients into a dull paste.
- Stacking too many tape/tube saturators that each gently roll off top-end.
- Reverb returns without HP — low-mid reverb covers the top of the dry signal.

## When to call it fixed
Loudness-matched A/B against reference shows comparable top-end energy on Spectrum above 8 kHz. Cymbals shimmer, vocal sits forward with breath audible, hats sparkle without becoming harsh. Bypass test: if your boosts/fixes off makes the mix dull again, you've found the right amount.
