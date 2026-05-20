---
id: trance-master
title: Trance master (wide, bright, LUFS-loud)
tags: [mastering, trance, edm, recipe]
synonyms: [trance-master, uplifting-trance-master, progressive-trance-master, psytrance-master]
intent: mastering-vocab
related: [mastering-chain-anatomy, loudness-targets, wide-stereo, supersaw-stab]
spv: []
---

## Target master
Wide stereo image, bright top, supersaw clarity, kick-bass pumping. Target -8 to -6 LUFS integrated, -1.0 dBTP ceiling, crest factor 6-8 dB. The kick must remain audible despite the dense supersaw chord stack.

## When to use
User asks for "trance master", "uplifting trance master", "EDM master", "wide stereo master", "loud festival master".

## Engineering rationale
- M/S high-shelf brightens the Sides without raising vocal sibilance.
- Multiband on the mids tames the supersaw chord stack at 1-3 kHz.
- Aggressive limiter is genre-typical; trance lives at -6 LUFS integrated.
- Stereo widening only above 200 Hz; below is mono-tight for kick punch.

## Ops
1. loadDevice: class=Utility position=master-1
2. setDeviceParam: device=Utility param=Gain value=-4
3. setDeviceParam: device=Utility param="Bass Mono" value=1
4. setDeviceParam: device=Utility param="Bass Mono Frequency" value=150
5. loadDevice: class="EQ Eight" position=master-2
6. setDeviceParam: device="EQ Eight" param="Edit Mode" value=M/S
7. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
8. setDeviceParam: device="EQ Eight" param="1 Filter Type A" value=highpass
9. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=30
10. setDeviceParam: device="EQ Eight" param="5 Filter On A" value=1
11. setDeviceParam: device="EQ Eight" param="5 Frequency A" value=2200
12. setDeviceParam: device="EQ Eight" param="5 Gain A" value=-1
13. loadDevice: class="Multiband Dynamics" position=master-3
14. setDeviceParam: device="Multiband Dynamics" param="Above Threshold Mid" value=-12
15. setDeviceParam: device="Multiband Dynamics" param="Above Ratio Mid" value=2.5
16. loadDevice: class="Glue Compressor" position=master-4
17. setDeviceParam: device="Glue Compressor" param=Threshold value=-10
18. setDeviceParam: device="Glue Compressor" param=Ratio value=2
19. setDeviceParam: device="Glue Compressor" param=Attack value=10
20. setDeviceParam: device="Glue Compressor" param=Release value=0.2
21. loadDevice: class="EQ Eight" position=master-5
22. setDeviceParam: device="EQ Eight" param="8 Filter On A" value=1
23. setDeviceParam: device="EQ Eight" param="8 Filter Type A" value=high-shelf
24. setDeviceParam: device="EQ Eight" param="8 Frequency A" value=12000
25. setDeviceParam: device="EQ Eight" param="8 Gain A" value=2.5
26. loadDevice: class=Utility position=master-6
27. setDeviceParam: device=Utility param=Width value=125
28. loadDevice: class=Limiter position=master-7
29. setDeviceParam: device=Limiter param=Ceiling value=-1.0
30. setDeviceParam: device=Limiter param=Gain value=5

## Common pitfalls
- Wide bass: phase collapse, sub disappears in mono. Always Bass Mono on.
- Excessive 2-4 kHz cut: supersaws lose presence; tame narrow buildups instead.
- Limiter saturation: trance kicks are short; limiter must not smear them.
