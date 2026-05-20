---
id: lo-fi-hip-hop-master
title: Lo-fi hip-hop master (warm, dark, tape saturation)
tags: [mastering, lo-fi, hip-hop, recipe, warm]
synonyms: [lofi-master, lo-fi-master, chillhop-master, study-beats-master]
intent: mastering-vocab
related: [mastering-chain-anatomy, warm-vintage, lo-fi-character, loudness-targets]
spv: []
---

## Target master
Warm, dark, dynamic. Tape saturation present. Highs rolled off. Drums dusty, not crisp. Target -12 to -10 LUFS integrated (preserves the cozy dynamics), -1.0 dBTP ceiling, crest factor 9-12 dB.

## When to use
User asks for "lo-fi master", "chillhop master", "warm master", "dark master", "tape master".

## Engineering rationale
- Saturator drives harmonics for analog warmth; the dry/wet stays high.
- Low-shelf cut at 60 Hz tightens the wobble bass typical of the genre.
- High-shelf cut at 8-10 kHz removes digital sheen.
- Light Glue at 1.5:1 hugs the mix without squashing the natural dynamic.

## Ops
1. loadDevice: class=Utility position=master-1
2. setDeviceParam: device=Utility param=Gain value=-3
3. loadDevice: class="EQ Eight" position=master-2
4. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
5. setDeviceParam: device="EQ Eight" param="1 Filter Type A" value=highpass
6. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=30
7. setDeviceParam: device="EQ Eight" param="2 Filter On A" value=1
8. setDeviceParam: device="EQ Eight" param="2 Filter Type A" value=low-shelf
9. setDeviceParam: device="EQ Eight" param="2 Frequency A" value=60
10. setDeviceParam: device="EQ Eight" param="2 Gain A" value=-1
11. loadDevice: class=Saturator position=master-3
12. setDeviceParam: device=Saturator param=Drive value=4
13. setDeviceParam: device=Saturator param="Dry/Wet" value=0.45
14. loadDevice: class="Glue Compressor" position=master-4
15. setDeviceParam: device="Glue Compressor" param=Threshold value=-12
16. setDeviceParam: device="Glue Compressor" param=Ratio value=2
17. setDeviceParam: device="Glue Compressor" param=Attack value=10
18. setDeviceParam: device="Glue Compressor" param=Release value=0.3
19. loadDevice: class="EQ Eight" position=master-5
20. setDeviceParam: device="EQ Eight" param="7 Filter On A" value=1
21. setDeviceParam: device="EQ Eight" param="7 Filter Type A" value=high-shelf
22. setDeviceParam: device="EQ Eight" param="7 Frequency A" value=9000
23. setDeviceParam: device="EQ Eight" param="7 Gain A" value=-2
24. loadDevice: class=Limiter position=master-6
25. setDeviceParam: device=Limiter param=Ceiling value=-1.0
26. setDeviceParam: device=Limiter param=Gain value=2

## Common pitfalls
- Over-limiting: lo-fi lives in dynamics. -10 LUFS is plenty.
- Saturator drive past 6: introduces harshness; the warmth becomes fizz.
- Forgetting vinyl crackle: optional layered crackle sample, low in the mix at -28 dBFS RMS.
