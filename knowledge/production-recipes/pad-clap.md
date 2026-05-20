---
id: pad-clap
title: Pad — Clap (Operator noise + bandpass + multi-burst feel)
tags: [drum, synth, percussion, clap, pad-recipe]
synonyms: [synth-clap, op-clap, 909-clap]
intent: shape-production-recipe
related: [synthetic-drum-kit, pad-snare]
spv: []
---

## Target sound
909-style clap from one Operator: noise generator, fast attack, bandpass-style focus around 1.2 kHz, medium decay. A real 909 clap is 3-4 quick noise bursts; we approximate with a sharp attack + short decay that reads as a single sharp clap.

## When to use
Applied automatically to MIDI 39 (clap pad) by applySyntheticDrumKit. The off-beat backbeat element of any sample-free kit.

## Engineering rationale
- Pure noise (Osc-A wave to a noise mode, or Noise On=1) — no tonal body; claps are broadband.
- Sharp attack (1 ms) — the clap is its transient.
- Medium decay (~180 ms) — slightly longer than a closed hat so the clap has body.
- Auto Filter bandpass centered ~1.2 kHz isolates the "smack" frequency of human-hand claps.
- Slight reverb on a return (caller can wire) glues the burst feel; if no reverb send is available, the band-filtered noise alone reads as a clap.

## Ops (executed in order on the target pad's Operator)
1. setDeviceParam: device=Operator param=Algorithm value=1
2. setDeviceParam: device=Operator param="Noise On" value=1
3. setDeviceParam: device=Operator param="Noise Level" value=0
4. setDeviceParam: device=Operator param="Osc-A Volume" value=-60
5. setDeviceParam: device=Operator param=Voices value=1
6. setDeviceParam: device=Operator param=Tone value=100
7. setDeviceParam: device=Operator param="Osc-A Volume Attack" value=1
8. setDeviceParam: device=Operator param="Osc-A Volume Decay" value=180
9. setDeviceParam: device=Operator param="Osc-A Volume Sustain" value=0
10. setDeviceParam: device=Operator param="Osc-A Volume Release" value=80
11. setDeviceParam: device=Operator param="LFO On" value=0
12. loadDevice: class="Auto Filter" position=after-Operator
13. setDeviceParam: device="Auto Filter" param="Filter Type" value=2
14. setDeviceParam: device="Auto Filter" param=Frequency value=1200
15. setDeviceParam: device="Auto Filter" param=Resonance value=0.4

## Common pitfalls
- No bandpass: noise reads as a long hiss, not a clap.
- Too long decay: turns the clap into a reverb tail; loses the percussive feel.
- Adding tonal carrier: a pitched clap sounds wrong (claps are unpitched).

## Param-name caveats
Auto Filter "Filter Type" enum: 0=LPF, 1=HPF, 2=BPF in most Live builds — verify on first apply.
