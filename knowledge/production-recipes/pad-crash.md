---
id: pad-crash
title: Pad — Crash cymbal (Operator noise + long decay)
tags: [drum, synth, percussion, crash, cymbal, pad-recipe]
synonyms: [synth-crash, op-crash, cymbal-synth]
intent: shape-production-recipe
related: [synthetic-drum-kit, pad-ride, pad-openHat]
spv: []
---

## Target sound
A wide-spectrum crash cymbal from one Operator: instant attack, very long decay (1500 ms+), broadband noise across the audible spectrum. The "section break" element — used at the top of a new phrase, not on every beat.

## When to use
Applied automatically to MIDI 49 (crash pad). One-shot section markers, transitions, arrangement signals.

## Engineering rationale
- Instant attack (0 ms): crash energy peaks at the strike.
- Long decay (1500 ms): the natural ring of a crashed cymbal — anything shorter sounds choked.
- Gentle HPF at 2 kHz only — unlike hats, the crash spectrum extends into the low-mids; aggressive HPF kills the body.
- No bandpass: the crash is wider than a clap or a hat.

## Ops (executed in order on the target pad's Operator)
1. setDeviceParam: device=Operator param=Algorithm value=1
2. setDeviceParam: device=Operator param="Noise On" value=1
3. setDeviceParam: device=Operator param="Noise Level" value=0
4. setDeviceParam: device=Operator param="Osc-A Volume" value=-60
5. setDeviceParam: device=Operator param=Voices value=1
6. setDeviceParam: device=Operator param="Osc-A Volume Attack" value=0
7. setDeviceParam: device=Operator param="Osc-A Volume Decay" value=1500
8. setDeviceParam: device=Operator param="Osc-A Volume Sustain" value=0
9. setDeviceParam: device=Operator param="Osc-A Volume Release" value=600
10. setDeviceParam: device=Operator param="LFO On" value=0
11. loadDevice: class="EQ Eight" position=after-Operator
12. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
13. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=2000

## Common pitfalls
- Decay too short: crash sounds like an open hat.
- Aggressive HPF: kills the body, leaves only sizzle.
- Triggering on every beat: crash is a section marker, not a pulse element.
