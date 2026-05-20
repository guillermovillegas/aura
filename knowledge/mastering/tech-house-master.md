---
id: tech-house-master
title: Tech house master (loud club master, Drum Buss + Glue + Limiter)
tags: [mastering, tech-house, club, loud, recipe]
synonyms: [tech-house-master, club-master, house-master, four-on-floor-master]
intent: mastering-vocab
related: [mastering-chain-anatomy, loudness-targets, headroom-and-leveling, tech-house-kick]
spv: []
---

## Target master
Loud, dry, punchy club master. Target -7 LUFS short-term, -9 to -8 LUFS integrated, -1.0 dBTP ceiling. The kick must remain the loudest transient. Sub bass mono below 120 Hz. Stereo image present but never wide on the lows.

## When to use
User asks for "tech house master", "club master", "make it loud for clubs", "house master loudness".

## Engineering rationale
- Glue Comp on the drum bus mimics SSL-style cohesion that defines tech house.
- Drum Buss on the master adds analog-flavored saturation that translates on club PA.
- Multiband Dynamics tames the kick's 200 Hz shoulder so the bass can sit beside it.
- Aggressive limiter is genre-appropriate; 4-5 dB GR is normal here.

## Ops (executed in order on the master track)
1. loadDevice: class=Utility position=master-1
2. setDeviceParam: device=Utility param=Gain value=-4
3. loadDevice: class="EQ Eight" position=master-2
4. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
5. setDeviceParam: device="EQ Eight" param="1 Filter Type A" value=highpass
6. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=28
7. setDeviceParam: device="EQ Eight" param="4 Filter On A" value=1
8. setDeviceParam: device="EQ Eight" param="4 Frequency A" value=250
9. setDeviceParam: device="EQ Eight" param="4 Gain A" value=-1.5
10. setDeviceParam: device="EQ Eight" param="4 Q A" value=1.5
11. loadDevice: class="Drum Buss" position=master-3
12. setDeviceParam: device="Drum Buss" param=Drive value=2
13. setDeviceParam: device="Drum Buss" param=Boom value=0
14. setDeviceParam: device="Drum Buss" param=Transients value=0
15. setDeviceParam: device="Drum Buss" param="Dry/Wet" value=0.3
16. loadDevice: class="Multiband Dynamics" position=master-4
17. setDeviceParam: device="Multiband Dynamics" param="Below Threshold Low" value=-18
18. setDeviceParam: device="Multiband Dynamics" param="Below Ratio Low" value=2
19. loadDevice: class="Glue Compressor" position=master-5
20. setDeviceParam: device="Glue Compressor" param=Threshold value=-10
21. setDeviceParam: device="Glue Compressor" param=Ratio value=2
22. setDeviceParam: device="Glue Compressor" param=Attack value=10
23. setDeviceParam: device="Glue Compressor" param=Release value=0.2
24. setDeviceParam: device="Glue Compressor" param=Makeup value=2
25. loadDevice: class="EQ Eight" position=master-6
26. setDeviceParam: device="EQ Eight" param="8 Filter On A" value=1
27. setDeviceParam: device="EQ Eight" param="8 Filter Type A" value=high-shelf
28. setDeviceParam: device="EQ Eight" param="8 Frequency A" value=10000
29. setDeviceParam: device="EQ Eight" param="8 Gain A" value=1
30. loadDevice: class=Limiter position=master-7
31. setDeviceParam: device=Limiter param=Ceiling value=-1.0
32. setDeviceParam: device=Limiter param=Gain value=4

## Common pitfalls
- Pushing limiter beyond 6 dB GR: kick loses snap, mix sounds fatigued.
- Forgetting bass mono: Utility on master with Bass Mono on at 120 Hz, or M/S EQ low-cut on Sides.
- Saturation too wet: 30-40% dry/wet on Drum Buss is the ceiling.
