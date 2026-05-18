---
id: harsh-mix
title: Harsh mix
tags: [mix-problem, presence, diagnostic, ear-fatigue]
synonyms: [harsh, brittle, piercing, abrasive, "ice picky", screechy, edgy, "hurts my ears", spiky, "too much presence", aggressive in a bad way]
intent: diagnose-fix
related: [ear-fatigue, brightness-harsh, over-compressed]
spv: []
---

## What producers mean
"Harsh" describes painful energy concentrated in the 2–5 kHz region — the band where the human ear is most sensitive and where consonants, snare crack, guitar bite, and cymbal stick noise all compete. The mix doesn't necessarily sound bright overall; it sounds aggressive in a way that's tiring within thirty seconds. Often the upper mids are objectively loud, but just as often the problem is *resonant peaks* on individual sources stacking into a single screech band, not a broad shelf boost.

## Diagnostic check
- Listen at low volume — does the mix still feel pointy? Harshness that survives low playback is structural, not just loud.
- Sweep a narrow EQ Eight boost (+4 dB, Q 6) from 2 kHz to 6 kHz on the master. Note frequencies that jump out — those are the resonances.
- Solo the snare, lead vocal, distorted guitars, and hi-hats. Any of them painful in isolation? Fix the source before mastering.
- Check the de-esser — if vocal sibilance is hitting -1 dB peaks above 5 kHz, that's a contributor.

## Live 12 stock-device fix recipe
1. `listTracks` and identify usual suspects: vocals, snare, distorted guitars, lead synths, hi-hats, cymbals.
2. On each, `loadDevice` EQ Eight. Narrow bell cut at the resonant frequency you found while sweeping (commonly 2.8 kHz, 3.5 kHz, or 4.5 kHz), Q 4–6, depth -2 to -5 dB.
3. For vocals, insert a Multiband Dynamics targeted at 2–5 kHz, downward compression, threshold engaging on the loudest syllables, 2–3 dB GR, attack 5 ms, release 50 ms — tames harshness only when it spikes.
4. Dedicated de-essing: EQ Eight in dynamic-band mode (Live 12 feature) on the vocal — bell at 6–8 kHz, threshold mode, range -6 dB.
5. On any distorted guitar or saturated synth, add a Glue Compressor with mild settings (2:1, slow attack 30 ms, auto release) just to round the upper-mid transients.
6. Master bus: Multiband Dynamics, mid band 2–5 kHz, gentle downward compression (1–2 dB GR) as a safety net — never as the primary fix.

## Common root causes
- Too much top-end boost on multiple tracks (every preset has a 3 kHz "presence" lift stacking up).
- Cheap or aggressive saturation/distortion plugins generating harmonic content right in the painful band.
- Over-bright reverb returns — Hall presets with no high-shelf taming on the wet signal.
- Resonant peaks on close-miked sources (snare top mic, vocal close-up) never tamed.
- Mastering chain pushed too hard into a limiter, generating intermodulation distortion in the upper mids.
- Tracks summing in phase at the same upper-mid frequency.

## When to call it fixed
You should be able to listen for 10+ minutes at moderate volume without instinctively reaching for the volume knob. A/B against a reference at matched loudness — your mix should feel equally present but not more painful. Bypass your cuts to confirm they're doing real work; if removing them doesn't make the mix worse, your problem is elsewhere.
