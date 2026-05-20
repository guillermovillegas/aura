---
id: pad-kick
title: Pad — Kick (Operator sine + pitch envelope)
tags: [drum, synth, percussion, kick, pad-recipe]
synonyms: [synth-kick, op-kick, 909-kick, 808-kick-pad]
intent: shape-production-recipe
related: [synthetic-drum-kit, 808, pad-snare, pad-tom]
spv: []
---

## Target sound
A 909/808-style kick from a single Operator inside a Drum Rack pad. Sharp pitch envelope (~150 Hz → ~50 Hz over 80 ms) gives the percussive head, fast amp envelope (5 ms attack / 200 ms decay / 0 sustain) shapes the body, pure sine carrier keeps the fundamental clean.

## When to use
User has no drum samples. Applied automatically by applySyntheticDrumKit to the kick pad (MIDI 36) of a synthetic kit. Produces audible kick on phone, laptop, and club speakers.

## Engineering rationale
- Sine carrier (Osc-A Wave=0) — only the fundamental, no upper partials to fight the bass.
- Pitch envelope (Amount ~24 semitones, Decay 80 ms) gives the "thump head" — without it the kick is a long tone.
- Amp envelope (A=5 ms, D=200 ms, S=0, R=100 ms) keeps the decay short enough to articulate sixteenth-note patterns without smearing into the next note.
- Transpose -12 puts the body at sub-kick range regardless of trigger MIDI; pad's in_note routing means the trigger note doesn't change pitch the way it would on a melodic instrument.
- Tone=0 keeps it pure; raise to add upper-octave click if the kick needs to read on small speakers.

## Ops (executed in order on the target pad's Operator)
1. setDeviceParam: device=Operator param=Algorithm value=1
2. setDeviceParam: device=Operator param="Osc-A Wave" value=0
3. setDeviceParam: device=Operator param=Voices value=1
4. setDeviceParam: device=Operator param=Transpose value=-12
5. setDeviceParam: device=Operator param=Tone value=0
6. setDeviceParam: device=Operator param="Pitch Env Amount" value=24
7. setDeviceParam: device=Operator param="Pitch Env Decay" value=80
8. setDeviceParam: device=Operator param="Pitch Env Initial" value=24
9. setDeviceParam: device=Operator param="Pitch Env End" value=0
10. setDeviceParam: device=Operator param="Osc-A Volume Attack" value=5
11. setDeviceParam: device=Operator param="Osc-A Volume Decay" value=200
12. setDeviceParam: device=Operator param="Osc-A Volume Sustain" value=0
13. setDeviceParam: device=Operator param="Osc-A Volume Release" value=100
14. setDeviceParam: device=Operator param="LFO On" value=0

## Common pitfalls
- Long amp decay: smears 16th-note kicks, kills articulation.
- Pitch envelope too short: the kick sounds like a sub blip with no attack.
- Adding chorus/width: kick must stay mono below 150 Hz.
- Transpose 0: kick body lands too high — sounds like a tom, not a kick.

## Param-name caveats
Operator parameter names in this file are best-effort from Live 12 LOM exposure. If your build labels envelopes "Vol < A" / "Vol < D" or "A:Volume:Attack" the runtime helper resolves by case-insensitive substring match. Spot-check on first run; failures are logged + skipped, not crash-causing.
