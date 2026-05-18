---
id: chorus-and-doubling
title: Chorus and Doubling
tags: [effects, chorus, modulation, width]
synonyms: [widen the lead, doubler, shimmer, chorus, ensemble, thicken, lush, 80s chorus, detune, micro-pitch, stereo widen]
intent: shape-effect
related: [doubling-stacking, wide-stereo, chorus-ensemble, movement-modulation]
spv: [chorused@effect, doubled@width, lush@width, shimmery@character]
---

## What producers mean
Chorus is short modulated delay (5–30 ms) detuning copies of the signal against the dry source — produces movement and stereo width without obvious echo. "Doubler" usually means micro-pitch detuning (±5–15 cents) panned hard L/R for a thicker, wider source without the wobble of true chorus. "Shimmer" colloquially can mean octave-up reverb but in the chorus context refers to bright, glassy ensemble modulation. "Widen the lead" most often translates to a subtle chorus or doubler on a send rather than insert.

## How to achieve it in Live 12 stock devices
Classic 80s chorus (synths, clean guitar):
1. `loadDevice` **Chorus-Ensemble**, Mode **Classic**, Rate **0.8–1.5 Hz**, Amount **35–55%**, Feedback small (10%).
2. Output Width **100%**, Dry/Wet **40–60%**.

Subtle stereo widen (lead vocal, lead synth):
1. **Chorus-Ensemble**, Mode **Ensemble**, Rate **0.25 Hz**, Amount **15–25%**, Width 100%, Dry/Wet **20–30%**.
2. Place on a return rather than insert if the dry tone must stay centered.

Doubler (micro-pitch detune, no wobble):
1. Two parallel **Utility** + pitch chain — but cleaner: use **Chorus-Ensemble** in **Ensemble** mode with Rate at near-zero (**0.05 Hz**) and Amount low (10%). The slow LFO acts as static detune.
2. Alternative true doubler: duplicate the track, on copy A insert **Utility** Width 0 panned L, on copy B Width 0 panned R, then add **Simpler/Sampler**-based formant shift OR `Frequency Shifter` (post-Sampler) with ±7 Hz offset. Hard-pan and blend at −6 dB.

Shimmer (ethereal lead/pad):
1. **Chorus-Ensemble** Ensemble mode, Rate **0.3 Hz**, Amount **40%**.
2. Follow with **Reverb** at long decay, send the chorus output to it.
3. Add **EQ Eight** high-shelf +3 dB above 8 kHz to bring out the glassy top.

Wide pad lushness:
1. **Chorus-Ensemble** → **Auto Pan** (sine, 0.15 Hz, Amount 20%) → **Reverb**.
2. Combination of detune + slow panning creates a moving stereo field.

Producer phrase → recipe:
- "Doubler on the vocal" → Ensemble at near-static low rate, 15–20% mix, on a return.
- "Make it shimmery" → Ensemble + bright reverb, high-shelf lift.
- "Widen the lead" → Ensemble 20% mix or Utility Width 130% — try Width first; reach for chorus only if widening alone sounds too narrow.

Aura: `applySpv` "doubled vocal" loads the static-LFO Ensemble at 20% mix; `applySpv` "shimmer" stacks Ensemble → Reverb on a return.

## When to use
Clean electric guitar (signature chorus tone), 80s-style synth leads and pads, lead vocals needing width without obvious effect, backing vocals to thicken stacks. Subtle settings work on virtually any sustained source.

## When NOT to use
Bass and kick (smears transients, destroys mono compatibility). Drums (smears attack). Sources you intend to keep tight and centered. Avoid heavy chorus when a Utility Width adjustment achieves the goal — chorus introduces phase issues that Width doesn't.
