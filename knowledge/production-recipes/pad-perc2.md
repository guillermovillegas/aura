---
id: pad-perc2
title: Pad — Perc 2 / shaker-agogo (Operator noise + ring-mod-ish bandpass)
tags: [drum, synth, percussion, perc, shaker, agogo, pad-recipe]
synonyms: [synth-shaker, op-perc-shaker, agogo-synth]
intent: shape-production-recipe
related: [synthetic-drum-kit, pad-perc1, pad-closedHat]
spv: []
---

## Target sound
A medium-bright shaker / agogo-ish element from Operator noise: short envelope, bandpass around 2.5 kHz, slight FM-style modulation gives it some pitch character (an agogo has a pitched component a shaker doesn't).

## When to use
Applied automatically to MIDI 52 (perc2 pad). Latin patterns, layered top percussion, the "shaker" or "agogo" voice in a kit.

## Engineering rationale
- Noise as the source — shaker is broadband.
- Bandpass at 2.5 kHz (between perc1's 3 kHz and the hat's 6 kHz) gives a distinct mid-bright signature so this pad sits between the perc and the hats in a layered pattern.
- Light Operator B sine on top adds a faint pitched accent — between a pure shaker and a pitched agogo.
- Slightly longer decay (~100 ms) than the closed hat so the pad has identity in the pattern.

## Ops (executed in order on the target pad's Operator)
1. setDeviceParam: device=Operator param=Algorithm value=1
2. setDeviceParam: device=Operator param="Noise On" value=1
3. setDeviceParam: device=Operator param="Noise Level" value=-3
4. setDeviceParam: device=Operator param="Osc-A Volume" value=-18
5. setDeviceParam: device=Operator param="Osc-A Wave" value=0
6. setDeviceParam: device=Operator param=Transpose value=24
7. setDeviceParam: device=Operator param=Voices value=1
8. setDeviceParam: device=Operator param="Osc-A Volume Attack" value=1
9. setDeviceParam: device=Operator param="Osc-A Volume Decay" value=100
10. setDeviceParam: device=Operator param="Osc-A Volume Sustain" value=0
11. setDeviceParam: device=Operator param="Osc-A Volume Release" value=50
12. setDeviceParam: device=Operator param="LFO On" value=0
13. loadDevice: class="Auto Filter" position=after-Operator
14. setDeviceParam: device="Auto Filter" param="Filter Type" value=2
15. setDeviceParam: device="Auto Filter" param=Frequency value=2500
16. setDeviceParam: device="Auto Filter" param=Resonance value=0.3

## Common pitfalls
- Decay > 200 ms: shaker turns into an off-beat hat; loses its perc identity.
- No bandpass: overlaps with the closed hat at 6 kHz; pad becomes redundant.
- Too much pitched component: shaker becomes a pitched bell, loses the dry rattling feel.
