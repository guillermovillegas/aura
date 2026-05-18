---
id: warm-vintage
title: Warm / Vintage / Analog Character
tags: [character, warmth, saturation, vintage]
synonyms: [warm, vintage, analog, tape, retro, fat, round, creamy, old-school, glued, console]
intent: shape-character
related: [aggressive-distorted, lo-fi-character, clean-modern]
spv: [warm@vocal, warm@bass, vintage@drums, fat@bass, analog@mix, tape@bus]
---

## What producers mean
The source feels too digital, sterile, or harsh — they want the softened highs, gentle harmonic thickening, and slight low-mid bloom that analog tape, tubes, and old consoles add. This is NOT distortion or grit; the listener shouldn't hear "effect", they should hear "the recording sounds older / more expensive". Distinguish from `lo-fi-character` (which embraces degradation and noise) and `aggressive-distorted` (which is audibly driven).

## How to achieve it in Live 12 stock devices
- Saturator: type=Analog Clip or Soft Sine, drive 3–6 dB, DC switch on, output trimmed to match input. Engage the soft-clip knee, keep WS Amount under 25%.
- EQ Eight: gentle high-shelf cut 1–2 dB around 10–12 kHz; small low-shelf bump 1 dB around 80–120 Hz; very subtle 2 dB dip around 2–3 kHz to soften digital edge.
- Glue Compressor: ratio 2:1, attack 10–30 ms, release Auto, 1–3 dB gain reduction, soft-clip on. Adds the "console glue" feel without obvious pumping.
- Cabinet (on bass / electric instruments): 4x12 or 2x12, mic=Dynamic off-axis, mix 30–50% for thickening.
- Pedal: type=Warm, sub 10–20%, drive low, for a tube-amp colored low-mid.
- Optional: Chorus-Ensemble in Ensemble mode, amount 10%, rate slow — emulates tape head wear/wow drift subtly.

## When to use
Vocals that sound clinical, ITB drums that feel "plasticky", synth basses that are too pristine, full mixes that need bus glue before mastering.

## When NOT to use
If the user says "dirty", "broken", or "crunchy" they want `aggressive-distorted` or `lo-fi-character` — vintage is the polite cousin. Also avoid on already-warm sources (Rhodes, vintage samples) where it will mud up the low-mids.
