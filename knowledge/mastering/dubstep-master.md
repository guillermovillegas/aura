---
id: dubstep-master
title: Dubstep master (sub bass headroom, transient peak preservation)
tags: [mastering, dubstep, bass, recipe]
synonyms: [dubstep-master, riddim-master, bass-music-master, wob-master]
intent: mastering-vocab
related: [mastering-chain-anatomy, loudness-targets, sub-bass-presence, headroom-and-leveling]
spv: []
---

## Target master
Massive sub bass intact, screech and growls bright but not piercing, transients on the drop preserved. Target -8 to -6 LUFS integrated, -1.0 dBTP ceiling. Sub mono below 120 Hz absolutely required.

## When to use
User asks for "dubstep master", "riddim master", "bass music master", "wob master", "heavy bass master".

## Engineering rationale
- Aggressive low-end control via Multiband: keep sub fundamentals, tame 100-200 Hz mud from layered growls.
- Slow attack on Glue lets the drop transient through; release tempo-synced (1/8 at 140 BPM = 214 ms).
- Saturation in the upper mids adds harmonics that translate the bass to small speakers.
- Limiter Gain modest because dubstep mixes are already dense; over-limiting kills the wobble's articulation.

## Ops
1. loadDevice: class=Utility position=master-1
2. setDeviceParam: device=Utility param=Gain value=-4
3. setDeviceParam: device=Utility param="Bass Mono" value=1
4. setDeviceParam: device=Utility param="Bass Mono Frequency" value=120
5. loadDevice: class="EQ Eight" position=master-2
6. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
7. setDeviceParam: device="EQ Eight" param="1 Filter Type A" value=highpass
8. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=25
9. setDeviceParam: device="EQ Eight" param="4 Filter On A" value=1
10. setDeviceParam: device="EQ Eight" param="4 Frequency A" value=180
11. setDeviceParam: device="EQ Eight" param="4 Gain A" value=-2
12. setDeviceParam: device="EQ Eight" param="4 Q A" value=2
13. loadDevice: class="Multiband Dynamics" position=master-3
14. setDeviceParam: device="Multiband Dynamics" param="Above Threshold Low" value=-10
15. setDeviceParam: device="Multiband Dynamics" param="Above Ratio Low" value=3
16. loadDevice: class=Saturator position=master-4
17. setDeviceParam: device=Saturator param=Drive value=3
18. setDeviceParam: device=Saturator param="Dry/Wet" value=0.3
19. loadDevice: class="Glue Compressor" position=master-5
20. setDeviceParam: device="Glue Compressor" param=Threshold value=-10
21. setDeviceParam: device="Glue Compressor" param=Ratio value=2
22. setDeviceParam: device="Glue Compressor" param=Attack value=30
23. setDeviceParam: device="Glue Compressor" param=Release value=0.2
24. loadDevice: class=Limiter position=master-6
25. setDeviceParam: device=Limiter param=Ceiling value=-1.0
26. setDeviceParam: device=Limiter param=Gain value=4

## Common pitfalls
- Wide sub: phase cancellation on club PA collapses the bass.
- Limiter Gain over 6: growl articulation disappears, drop becomes a flat wall.
- Cutting below 30 Hz too aggressively: the genre lives there. 25 Hz HP is the floor.
