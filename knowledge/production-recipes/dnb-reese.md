---
id: dnb-reese
title: DnB Reese (detuned saw stack + filter LFO + distortion)
tags: [bass, dnb, reese, neuro, dark]
synonyms: [reese, reese bass, neurofunk bass, dnb bass]
intent: shape-production-recipe
related: [design-reese-bass, program-a-reese-bass, dubstep-wobble]
spv: []
---

## Target sound
A growling, harmonically dense bass with audible movement from internal detuning beating against itself. Filter slowly opens and closes; distortion brings the upper harmonics needed for the bass to be perceived on small speakers. Defining bass of neuro/techstep DnB.

## When to use
User asks for "Reese", "Reese bass", "DnB bass", "neuro bass", "neurofunk bass", "growl bass", "movement bass". Drum and bass (172-176 BPM), dubstep half-time, neuro.

## Engineering rationale
- Two detuned saws (~5-15 cents) produce slow beating in the low mids — the Reese signature movement.
- Filter LFO modulating cutoff at a slow rate (1/2 or 1/1) adds tonal motion across bars.
- Distortion is non-negotiable for DnB Reese: a clean saw stack disappears on club PA. The mid harmonics produced by overdrive are what carries the bass through.
- HP at 40 Hz keeps the sub register clean for a separate sub-layer underneath.

## Ops (executed in order on the target track)
1. ensureDevice: class=Wavetable
2. setDeviceParam: device=Wavetable param="Osc-1 Wave Pos" value=0
3. setDeviceParam: device=Wavetable param="Osc-1 Effect Mode" value=2
4. setDeviceParam: device=Wavetable param="Osc-1 Effect 1" value=0.3
5. setDeviceParam: device=Wavetable param="Voice Count" value=3
6. setDeviceParam: device=Wavetable param=Transpose value=-12
7. setDeviceParam: device=Wavetable param="Filter 1 Frequency" value=1500
8. setDeviceParam: device=Wavetable param="Filter 1 Resonance" value=0.3
9. setDeviceParam: device=Wavetable param="LFO 1 Rate" value=0.25
10. setDeviceParam: device=Wavetable param="LFO 1 Amount" value=0.5
11. loadDevice: class="Auto Filter" position=after-Wavetable
12. setDeviceParam: device="Auto Filter" param=Frequency value=1200
13. setDeviceParam: device="Auto Filter" param="LFO Amount" value=0.5
14. setDeviceParam: device="Auto Filter" param="LFO Rate" value=0.5
15. loadDevice: class=Saturator position=after-AutoFilter
16. setDeviceParam: device=Saturator param=Drive value=12
17. setDeviceParam: device=Saturator param="Dry/Wet" value=0.7
18. loadDevice: class="EQ Eight" position=after-Saturator
19. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
20. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=40

## Common pitfalls
- No distortion: clean Reese is inaudible on phone speakers — most listeners hear nothing.
- LFO too fast: turns the Reese into a wobble bass (use dubstep-wobble recipe for that).
- Detune too wide: stops sounding harmonic, just noisy.
- Skipping the HP at 40 Hz: tramples on the sub layer.
