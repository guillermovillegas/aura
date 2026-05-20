---
id: pad-ride
title: Pad — Ride cymbal (Operator noise + high HPF, medium decay)
tags: [drum, synth, percussion, ride, cymbal, pad-recipe]
synonyms: [synth-ride, op-ride, ride-cymbal-synth]
intent: shape-production-recipe
related: [synthetic-drum-kit, pad-crash, pad-openHat]
spv: []
---

## Target sound
A ride cymbal: brighter and tighter than a crash, with a steady ping rather than a wash. Medium-long decay (~800 ms), HPF at 4 kHz to keep the bell-like top end, slight resonance for a subtle pitch focus.

## When to use
Applied automatically to MIDI 51 (ride pad). Jazz-trap rides, drum-and-bass quarter-note rides, jazz swing.

## Engineering rationale
- 800 ms decay sits between a closed hat (50 ms) and a crash (1500 ms) — characteristic ride length.
- HPF at 4 kHz — lower than the hat HPF (6 kHz) because the ride's bell has more 4-5 kHz energy than a hat.
- Slight Auto Filter resonance bump at 5 kHz approximates the ride's pitched bell.

## Ops (executed in order on the target pad's Operator)
1. setDeviceParam: device=Operator param=Algorithm value=1
2. setDeviceParam: device=Operator param="Noise On" value=1
3. setDeviceParam: device=Operator param="Noise Level" value=0
4. setDeviceParam: device=Operator param="Osc-A Volume" value=-60
5. setDeviceParam: device=Operator param=Voices value=1
6. setDeviceParam: device=Operator param="Osc-A Volume Attack" value=1
7. setDeviceParam: device=Operator param="Osc-A Volume Decay" value=800
8. setDeviceParam: device=Operator param="Osc-A Volume Sustain" value=0
9. setDeviceParam: device=Operator param="Osc-A Volume Release" value=300
10. setDeviceParam: device=Operator param="LFO On" value=0
11. loadDevice: class="Auto Filter" position=after-Operator
12. setDeviceParam: device="Auto Filter" param="Filter Type" value=1
13. setDeviceParam: device="Auto Filter" param=Frequency value=4000
14. setDeviceParam: device="Auto Filter" param=Resonance value=0.3

## Common pitfalls
- Decay too long: ride blurs into a crash.
- Decay too short: ride sounds like an open hat.
- HPF too high (>6 kHz): kills the bell character; ride sounds like a hat.
