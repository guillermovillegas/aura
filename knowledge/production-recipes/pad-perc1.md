---
id: pad-perc1
title: Pad — Perc 1 / metallic pluck (Operator FM, bright bandpass)
tags: [drum, synth, percussion, perc, cowbell, pad-recipe]
synonyms: [synth-perc, op-perc-metallic, cowbell-synth, fm-pluck]
intent: shape-production-recipe
related: [synthetic-drum-kit, pad-perc2, phonk-cowbell]
spv: []
---

## Target sound
A short metallic perc / cowbell-ish pluck from one Operator using FM (Algorithm 2 — B modulates A). Inharmonic ratio between modulator and carrier gives the metallic bite; quick envelope makes it percussive.

## When to use
Applied automatically to MIDI 50 (perc1 pad). Latin/Afro patterns, top-layer percussion, 16th-note metallic accents.

## Engineering rationale
- FM ratio 1:1.41 (carrier:modulator) — inharmonic, classic cowbell-ish bite.
- Short modulator envelope (50 ms decay) makes the FM character pluck-like rather than sustained.
- Bandpass around 3 kHz isolates the bright bell-bite band.
- Carrier amp envelope 5/100/0 — pluck, no sustain.

## Ops (executed in order on the target pad's Operator)
1. setDeviceParam: device=Operator param=Algorithm value=2
2. setDeviceParam: device=Operator param="Osc-A Wave" value=0
3. setDeviceParam: device=Operator param="Osc-B Wave" value=0
4. setDeviceParam: device=Operator param=Voices value=1
5. setDeviceParam: device=Operator param=Transpose value=12
6. setDeviceParam: device=Operator param="Osc-A Coarse" value=1
7. setDeviceParam: device=Operator param="Osc-B Coarse" value=1
8. setDeviceParam: device=Operator param="Osc-B Fine" value=41
9. setDeviceParam: device=Operator param="Osc-B Level" value=-12
10. setDeviceParam: device=Operator param="Osc-B Volume Attack" value=1
11. setDeviceParam: device=Operator param="Osc-B Volume Decay" value=50
12. setDeviceParam: device=Operator param="Osc-B Volume Sustain" value=0
13. setDeviceParam: device=Operator param="Osc-A Volume Attack" value=5
14. setDeviceParam: device=Operator param="Osc-A Volume Decay" value=100
15. setDeviceParam: device=Operator param="Osc-A Volume Sustain" value=0
16. setDeviceParam: device=Operator param="Osc-A Volume Release" value=80
17. setDeviceParam: device=Operator param="LFO On" value=0
18. loadDevice: class="Auto Filter" position=after-Operator
19. setDeviceParam: device="Auto Filter" param="Filter Type" value=2
20. setDeviceParam: device="Auto Filter" param=Frequency value=3000
21. setDeviceParam: device="Auto Filter" param=Resonance value=0.4

## Common pitfalls
- Integer ratio (1:1, 1:2): kills the metallic character; sounds like a harmonic pluck instead.
- Long modulator decay: FM character sustains, sounds like a bell instead of a perc.
- No bandpass: the FM perc reads as a thin pluck rather than a metallic accent.
