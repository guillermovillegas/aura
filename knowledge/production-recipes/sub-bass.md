---
id: sub-bass
title: Sub bass (sine-fundamental, sub register)
tags: [bass, sub, low-end, mono]
synonyms: [sub, 808 sub, sine bass, fundamental bass, low-end fundamental]
intent: shape-production-recipe
related: [program-a-sub-bass, low-end-mono, sidechain-with-shaper-lfo, 808]
spv: []
---

## Target sound
A pure sub-octave fundamental at 30-80 Hz that you feel more than hear. No mids, no harmonics, no character. Headphones reveal it; speakers move air. Mono. No motion. The kick's energetic complement under the song.

## When to use
User asks for "sub bass", "808 sub", "feel the low end", "weight underneath the bass", "fundamental". Tech-house, trap, drill, future bass, dubstep half-time drops, modern pop low ends.

## Engineering rationale
- Anything above ~120 Hz is harmonics not fundamental — kill them with a steep LP so the bass doesn't fight the kick or muddy the mix.
- Drop pitch 2 octaves so middle-C input plays the actual sub register (C1 ~= 32 Hz).
- A bare Operator is a 440 Hz sine — useless as bass. You MUST transpose down and filter higher partials, or the "sub" is actually a mid-octave tone.
- Mono enforcement: stereo sub frequencies phase-cancel on club PA and consume extra headroom.
- Sidechain to the kick so the kick's transient cuts through.

## Ops (executed in order on the target track)
1. ensureDevice: class=Operator
2. setDeviceParam: device=Operator param=Algorithm value=1
3. setDeviceParam: device=Operator param="A Coarse" value=1
4. setDeviceParam: device=Operator param="Osc-A Wave" value=0
5. setDeviceParam: device=Operator param=Voices value=1
6. setDeviceParam: device=Operator param=Transpose value=-24
7. loadDevice: class="EQ Eight" position=after-Operator
8. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
9. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=30
10. setDeviceParam: device="EQ Eight" param="8 Filter On A" value=1
11. setDeviceParam: device="EQ Eight" param="8 Frequency A" value=120
12. loadDevice: class=Utility position=after-EQEight
13. setDeviceParam: device=Utility param="Stereo Width" value=0
14. loadDevice: class=Compressor position=after-Utility
15. setDeviceParam: device=Compressor param=Threshold value=-18
16. setDeviceParam: device=Compressor param=Ratio value=4
17. setDeviceParam: device=Compressor param=Attack value=5
18. setDeviceParam: device=Compressor param=Release value=120

## Common pitfalls
- Adding distortion: defeats the purpose. Sub bass should be clean fundamental.
- Stereo widening: sub frequencies must stay mono. Wider sub = phase issues on club systems.
- Skipping the LP: leaves a 440 Hz default-sine tone that fights every other element.
- Long release: blurs into next note, muddies the low end on busy basslines.
