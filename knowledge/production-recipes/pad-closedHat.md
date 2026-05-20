---
id: pad-closedHat
title: Pad — Closed hi-hat (Operator noise + HPF, tight envelope)
tags: [drum, synth, percussion, hat, hi-hat, pad-recipe]
synonyms: [synth-hat, op-hat, closed-hat-synth]
intent: shape-production-recipe
related: [synthetic-drum-kit, pad-openHat, pad-crash, pad-ride]
spv: []
---

## Target sound
A tight, sizzly closed hi-hat from Operator noise. Very fast attack (1 ms), very short decay (50 ms), aggressive HPF at 6 kHz to strip all low energy and leave only the metallic shimmer band.

## When to use
Applied automatically to MIDI 42 (closed-hat pad). Drives every 16th-note pattern on house, techno, trap.

## Engineering rationale
- Pure noise; no carrier — hats have no fundamental.
- 50 ms decay is the difference between closed and open hat (open = 400+ ms).
- HPF at 6 kHz removes the low-mid hiss that would otherwise mud up the mix on a busy hat pattern.
- No reverb, no width — closed hats are dry and centered; reverb makes them mush.

## Ops (executed in order on the target pad's Operator)
1. setDeviceParam: device=Operator param=Algorithm value=1
2. setDeviceParam: device=Operator param="Noise On" value=1
3. setDeviceParam: device=Operator param="Noise Level" value=0
4. setDeviceParam: device=Operator param="Osc-A Volume" value=-60
5. setDeviceParam: device=Operator param=Voices value=1
6. setDeviceParam: device=Operator param="Osc-A Volume Attack" value=1
7. setDeviceParam: device=Operator param="Osc-A Volume Decay" value=50
8. setDeviceParam: device=Operator param="Osc-A Volume Sustain" value=0
9. setDeviceParam: device=Operator param="Osc-A Volume Release" value=30
10. setDeviceParam: device=Operator param="LFO On" value=0
11. loadDevice: class="EQ Eight" position=after-Operator
12. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
13. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=6000

## Common pitfalls
- Decay > 80 ms: now it's a half-open hat, not closed — patterns lose tightness.
- HPF too low (<4 kHz): hat reads as a noise hiss, not a metallic chick.
- Width or reverb: kills the tightness; closed hats are dry.

## Param-name caveats
EQ Eight bands are 1-indexed in LOM param names ("1 Filter On A", "1 Frequency A"). Filter Type for band 1 defaults to HPF; setting "1 Filter On A" = 1 is sufficient if the band's stored type is already HPF. If you need to be explicit, add "1 Filter Type A" value=1 (HPF).
