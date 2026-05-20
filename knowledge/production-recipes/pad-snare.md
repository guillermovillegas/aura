---
id: pad-snare
title: Pad — Snare (Operator noise + tone + HPF)
tags: [drum, synth, percussion, snare, pad-recipe]
synonyms: [synth-snare, op-snare, acoustic-snare-synth]
intent: shape-production-recipe
related: [synthetic-drum-kit, pad-kick, pad-clap, boom-bap-snare]
spv: []
---

## Target sound
An acoustic-ish snare crack from one Operator: a tonal body (sine ~200 Hz with light pitch envelope) layered with the Operator noise generator for the rattle. Tight amp envelope (5 ms attack / 120 ms decay) keeps the transient sharp; EQ Eight HPF at 200 Hz after the Operator removes any boom that would clash with the kick.

## When to use
Applied automatically to MIDI 38 (snare pad) by applySyntheticDrumKit. Produces a real snare from zero samples.

## Engineering rationale
- Operator's Noise oscillator + a sine carrier covers both the snare's tonal body (~200 Hz) and the wire rattle (broadband noise) — the two layers a real snare combines.
- Light pitch envelope on the tone (+8 semis decaying over 25 ms) gives the snare its "snap" without sounding like a tom.
- Tight envelope: A=5 ms, D=120 ms, S=0 — anything longer turns the snare into a brushed sound.
- EQ Eight HPF at 200 Hz removes low-frequency mud so the snare and kick don't fight in the 50-150 Hz zone.

## Ops (executed in order on the target pad's Operator)
1. setDeviceParam: device=Operator param=Algorithm value=1
2. setDeviceParam: device=Operator param="Osc-A Wave" value=0
3. setDeviceParam: device=Operator param=Voices value=1
4. setDeviceParam: device=Operator param=Transpose value=0
5. setDeviceParam: device=Operator param=Tone value=70
6. setDeviceParam: device=Operator param="Noise On" value=1
7. setDeviceParam: device=Operator param="Noise Level" value=-6
8. setDeviceParam: device=Operator param="Pitch Env Amount" value=8
9. setDeviceParam: device=Operator param="Pitch Env Decay" value=25
10. setDeviceParam: device=Operator param="Osc-A Volume Attack" value=5
11. setDeviceParam: device=Operator param="Osc-A Volume Decay" value=120
12. setDeviceParam: device=Operator param="Osc-A Volume Sustain" value=0
13. setDeviceParam: device=Operator param="Osc-A Volume Release" value=80
14. setDeviceParam: device=Operator param="LFO On" value=0
15. loadDevice: class="EQ Eight" position=after-Operator
16. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
17. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=200

## Common pitfalls
- Too much noise: turns snare into a hi-hat-like hiss with no body.
- Too little noise: tonal-only snare sounds like a synthesized tom — no "crack".
- Long decay: smears against fast snare rolls.
- Skipping the HPF: snare boom collides with kick fundamental.

## Param-name caveats
"Noise On" / "Noise Level" naming varies — Operator may expose noise via Osc-B routed through Algorithm 11 instead. If your runtime logs param-not-found on these, fall back to algorithm 11 + Osc-B set to noise wave.
