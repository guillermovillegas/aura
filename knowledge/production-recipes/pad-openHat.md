---
id: pad-openHat
title: Pad — Open hi-hat (Operator noise + HPF, long decay)
tags: [drum, synth, percussion, hat, open-hat, pad-recipe]
synonyms: [synth-open-hat, op-open-hat]
intent: shape-production-recipe
related: [synthetic-drum-kit, pad-closedHat, pad-ride]
spv: []
---

## Target sound
Same Operator noise + HPF chain as the closed hat, but the amp envelope decays over ~400 ms so the hat rings on the off-beat. The cousin of the closed hat — every house/techno/trap groove uses both.

## When to use
Applied automatically to MIDI 46 (open-hat pad). Off-beat hat in four-on-the-floor patterns; ride substitute in modern hip-hop.

## Engineering rationale
- Decay = 400 ms — long enough to ring through the off-beat 8th but short enough to choke before the next downbeat lands.
- Same HPF (6 kHz) — open hats want the same brightness as closed; only the decay differs.
- No sustain — once the hat is open it must fade naturally; sustained noise sounds like a tape hiss.

## Ops (executed in order on the target pad's Operator)
1. setDeviceParam: device=Operator param=Algorithm value=1
2. setDeviceParam: device=Operator param="Noise On" value=1
3. setDeviceParam: device=Operator param="Noise Level" value=0
4. setDeviceParam: device=Operator param="Osc-A Volume" value=-60
5. setDeviceParam: device=Operator param=Voices value=1
6. setDeviceParam: device=Operator param="Osc-A Volume Attack" value=1
7. setDeviceParam: device=Operator param="Osc-A Volume Decay" value=400
8. setDeviceParam: device=Operator param="Osc-A Volume Sustain" value=0
9. setDeviceParam: device=Operator param="Osc-A Volume Release" value=200
10. setDeviceParam: device=Operator param="LFO On" value=0
11. loadDevice: class="EQ Eight" position=after-Operator
12. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
13. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=6000

## Common pitfalls
- Decay too long (> 800 ms): bleeds into the next downbeat, sounds like a crash.
- Decay too short (< 200 ms): indistinguishable from the closed hat.
- Adding sustain: turns the open hat into a continuous noise wash.
