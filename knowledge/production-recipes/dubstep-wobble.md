---
id: dubstep-wobble
title: Dubstep wobble (Wavetable + Auto Filter LFO + distortion)
tags: [bass, wobble, dubstep, lfo]
synonyms: [wobble, wobble bass, dubstep bass, brostep bass]
intent: shape-production-recipe
related: [dnb-reese, dubstep-wobble]
spv: []
---

## Target sound
A heavy bass with a slow LP filter sweep driven by a tempo-synced LFO (typically 1/4 or 1/8), creating the rhythmic "wobble" pulse. Heavy distortion adds the formant-like grit that makes the bass sound vocal/aggressive. Half-time feel.

## When to use
User asks for "wobble", "wobble bass", "dubstep bass", "brostep bass", "growl bass" (DnB calls this Reese). Dubstep (140 BPM half-time), brostep, riddim, future-bass drop sections.

## Engineering rationale
- LFO on filter cutoff at 1/4 or 1/8 sync = the wobble rhythm. Adjustable.
- Slow Reese-style saw stack underneath gives the harmonic content for the filter to chew through.
- Distortion (Saturator high drive) provides the formant peaks that make a wobble sound vocal.
- HP at 35 Hz keeps the sub under a separate sub-layer.
- LP cap at 6 kHz prevents the distortion from getting harsh in the high end.

## Ops (executed in order on the target track)
1. ensureDevice: class=Wavetable
2. setDeviceParam: device=Wavetable param="Osc-1 Wave Pos" value=0
3. setDeviceParam: device=Wavetable param="Osc-1 Effect Mode" value=2
4. setDeviceParam: device=Wavetable param="Osc-1 Effect 1" value=0.3
5. setDeviceParam: device=Wavetable param="Voice Count" value=3
6. setDeviceParam: device=Wavetable param=Transpose value=-12
7. setDeviceParam: device=Wavetable param=Voices value=1
8. loadDevice: class="Auto Filter" position=after-Wavetable
9. setDeviceParam: device="Auto Filter" param=Frequency value=800
10. setDeviceParam: device="Auto Filter" param=Resonance value=0.4
11. setDeviceParam: device="Auto Filter" param="LFO Amount" value=0.8
12. setDeviceParam: device="Auto Filter" param="LFO Rate Sync" value=1
13. setDeviceParam: device="Auto Filter" param="LFO Beats" value=4
14. setDeviceParam: device="Auto Filter" param="LFO Shape" value=1
15. loadDevice: class=Saturator position=after-AutoFilter
16. setDeviceParam: device=Saturator param=Drive value=16
17. setDeviceParam: device=Saturator param="Dry/Wet" value=0.8
18. loadDevice: class="EQ Eight" position=after-Saturator
19. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
20. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=35
21. setDeviceParam: device="EQ Eight" param="8 Filter On A" value=1
22. setDeviceParam: device="EQ Eight" param="8 Frequency A" value=6000

## Common pitfalls
- Triangle LFO: too smooth, no rhythmic punch. Use square or sine for clearer wobble.
- LFO rate unsynced: wobble drifts off the grid, sounds amateurish.
- No distortion: wobble is just a filtered saw — flat and lifeless.
- Wobble + heavy reverb: blurs the rhythmic pumping that IS the wobble.
