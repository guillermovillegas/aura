---
id: synthwave-master
title: Synthwave master (warm, chorused, nostalgic compression)
tags: [mastering, synthwave, retrowave, recipe]
synonyms: [synthwave-master, retrowave-master, outrun-master, 80s-master]
intent: mastering-vocab
related: [mastering-chain-anatomy, 80s-synthpop, warm-vintage, loudness-targets]
spv: []
---

## Target master
Warm, slightly hazy, mid-forward. Highs softened but present (analog cassette quality). Target -12 to -10 LUFS integrated, -1.0 dBTP ceiling, crest factor 9-11 dB. Drums dry, gated reverb on the snare emphasized.

## When to use
User asks for "synthwave master", "retrowave master", "80s master", "outrun master", "vaporwave master".

## Engineering rationale
- Saturator with Soft Sine drive recreates the cassette / VHS harmonic flavor.
- High-shelf softens the digital top end so it feels tape-rolled-off.
- Glue Comp slow attack preserves the gated snare transient that defines the genre.
- Moderate loudness preserves the nostalgic dynamics; this is not festival music.

## Ops
1. loadDevice: class=Utility position=master-1
2. setDeviceParam: device=Utility param=Gain value=-3
3. loadDevice: class="EQ Eight" position=master-2
4. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
5. setDeviceParam: device="EQ Eight" param="1 Filter Type A" value=highpass
6. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=30
7. setDeviceParam: device="EQ Eight" param="4 Filter On A" value=1
8. setDeviceParam: device="EQ Eight" param="4 Frequency A" value=200
9. setDeviceParam: device="EQ Eight" param="4 Gain A" value=1
10. setDeviceParam: device="EQ Eight" param="4 Q A" value=1
11. loadDevice: class=Saturator position=master-3
12. setDeviceParam: device=Saturator param=Type value="Soft Sine"
13. setDeviceParam: device=Saturator param=Drive value=4
14. setDeviceParam: device=Saturator param="Dry/Wet" value=0.4
15. loadDevice: class="Glue Compressor" position=master-4
16. setDeviceParam: device="Glue Compressor" param=Threshold value=-12
17. setDeviceParam: device="Glue Compressor" param=Ratio value=2
18. setDeviceParam: device="Glue Compressor" param=Attack value=30
19. setDeviceParam: device="Glue Compressor" param=Release value=0.3
20. loadDevice: class="EQ Eight" position=master-5
21. setDeviceParam: device="EQ Eight" param="7 Filter On A" value=1
22. setDeviceParam: device="EQ Eight" param="7 Filter Type A" value=high-shelf
23. setDeviceParam: device="EQ Eight" param="7 Frequency A" value=8000
24. setDeviceParam: device="EQ Eight" param="7 Gain A" value=-1.5
25. loadDevice: class=Limiter position=master-6
26. setDeviceParam: device=Limiter param=Ceiling value=-1.0
27. setDeviceParam: device=Limiter param=Gain value=2

## Common pitfalls
- Brightening past +1 dB at 10 kHz: kills the cassette warmth.
- Over-limiting: synthwave kicks need room. -10 LUFS is plenty.
- No mid-boost: synthwave lives in the 200-500 Hz "creamy" region.
