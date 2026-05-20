---
id: pad-tom
title: Pad — Floor tom (Operator sine + medium pitch envelope)
tags: [drum, synth, percussion, tom, pad-recipe]
synonyms: [synth-tom, op-tom, floor-tom-synth]
intent: shape-production-recipe
related: [synthetic-drum-kit, pad-kick]
spv: []
---

## Target sound
A floor tom from one Operator sine: tonal body (~100 Hz → ~60 Hz), medium pitch envelope (gentler than the kick), longer decay (~350 ms) so the tom rings musically. The "body fills" element of any kit.

## When to use
Applied automatically to MIDI 45 (tom pad). Drum fills, transitions, rolls.

## Engineering rationale
- Sine carrier — toms are pure tones with no upper partials.
- Pitch envelope amount is smaller than the kick (12 semis vs 24): tom pitch sweep is musical, not percussive.
- Decay is longer than kick (350 ms vs 200 ms): toms ring; kicks punch.
- Transpose -7 (perfect fifth below trigger) gives floor-tom range — different pads can be tuned by changing Transpose alone (rack tom, mid tom, floor tom).

## Ops (executed in order on the target pad's Operator)
1. setDeviceParam: device=Operator param=Algorithm value=1
2. setDeviceParam: device=Operator param="Osc-A Wave" value=0
3. setDeviceParam: device=Operator param=Voices value=1
4. setDeviceParam: device=Operator param=Transpose value=-7
5. setDeviceParam: device=Operator param=Tone value=20
6. setDeviceParam: device=Operator param="Pitch Env Amount" value=12
7. setDeviceParam: device=Operator param="Pitch Env Decay" value=200
8. setDeviceParam: device=Operator param="Pitch Env Initial" value=12
9. setDeviceParam: device=Operator param="Pitch Env End" value=0
10. setDeviceParam: device=Operator param="Osc-A Volume Attack" value=2
11. setDeviceParam: device=Operator param="Osc-A Volume Decay" value=350
12. setDeviceParam: device=Operator param="Osc-A Volume Sustain" value=0
13. setDeviceParam: device=Operator param="Osc-A Volume Release" value=150
14. setDeviceParam: device=Operator param="LFO On" value=0

## Common pitfalls
- Pitch env too large: tom sounds like a sweeping kick, not a tom.
- Decay too short: tom sounds like a muted kick.
- Adding noise: turns the tom into a snare; toms are tonal-only.
