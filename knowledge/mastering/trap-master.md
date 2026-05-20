---
id: trap-master
title: Trap master (808-headroom-preserving, Glue Comp slow)
tags: [mastering, trap, hip-hop, 808, recipe]
synonyms: [trap-master, modern-hip-hop-master, 808-master, drill-master]
intent: mastering-vocab
related: [mastering-chain-anatomy, 808, sub-bass-presence, loudness-targets]
spv: []
---

## Target master
808 sub-fundamentals intact, hi-hats crisp on top, vocals up front. Target -10 to -8 LUFS integrated, -1.0 dBTP ceiling, crest factor 7-9 dB. The 808 must dominate the low end without crushing the mix.

## When to use
User asks for "trap master", "modern hip-hop master", "808 master", "drill master", "make it knock".

## Engineering rationale
- 808 lives at 40-60 Hz. HP at 25 Hz preserves it; HP at 40 Hz kills it.
- Glue Comp must not duck on every 808 hit, so slow attack and high threshold.
- Saturator brings harmonics that translate the 808 to small speakers and earbuds.
- Multiband controls the 808 sustain so it does not eat the kick transient's headroom.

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
10. setDeviceParam: device="EQ Eight" param="4 Frequency A" value=300
11. setDeviceParam: device="EQ Eight" param="4 Gain A" value=-1
12. loadDevice: class="Multiband Dynamics" position=master-3
13. setDeviceParam: device="Multiband Dynamics" param="Above Threshold Low" value=-10
14. setDeviceParam: device="Multiband Dynamics" param="Above Ratio Low" value=2.5
15. loadDevice: class=Saturator position=master-4
16. setDeviceParam: device=Saturator param=Drive value=3
17. setDeviceParam: device=Saturator param="Dry/Wet" value=0.3
18. loadDevice: class="Glue Compressor" position=master-5
19. setDeviceParam: device="Glue Compressor" param=Threshold value=-8
20. setDeviceParam: device="Glue Compressor" param=Ratio value=2
21. setDeviceParam: device="Glue Compressor" param=Attack value=30
22. setDeviceParam: device="Glue Compressor" param=Release value=0.3
23. loadDevice: class="EQ Eight" position=master-6
24. setDeviceParam: device="EQ Eight" param="8 Filter On A" value=1
25. setDeviceParam: device="EQ Eight" param="8 Filter Type A" value=high-shelf
26. setDeviceParam: device="EQ Eight" param="8 Frequency A" value=11000
27. setDeviceParam: device="EQ Eight" param="8 Gain A" value=1.5
28. loadDevice: class=Limiter position=master-7
29. setDeviceParam: device=Limiter param=Ceiling value=-1.0
30. setDeviceParam: device=Limiter param=Gain value=3

## Common pitfalls
- Fast Glue attack: ducks on every 808 hit, kills the boom.
- HP above 30 Hz: kills the 808 sub fundamental that defines the genre.
- Hi-hat shelf too hot: cymbals become piercing on earbuds.
