---
id: vocal-pop-master
title: Vocal-pop master (vocal-forward dynamic EQ + multiband)
tags: [mastering, vocal, pop, recipe]
synonyms: [vocal-master, vocal-pop-master, singer-songwriter-master, ballad-master]
intent: mastering-vocab
related: [mastering-chain-anatomy, pop-master, loudness-targets, vocal-pop]
spv: []
---

## Target master
Vocal sits prominently above the instrumental, 3-5 dB louder in RMS. Sibilance controlled. Target -12 to -10 LUFS integrated, -1.0 dBTP ceiling, crest factor 9-11 dB. Air shelf present, sibilance band tamed.

## When to use
User asks for "vocal pop master", "vocal-forward master", "singer-songwriter master", "ballad master", "make the vocal sit on top".

## Engineering rationale
- Dynamic EQ at 6 kHz catches sibilance only when it spikes, not constantly.
- Multiband on the mid band controls instrumental crowding around the vocal's 1-3 kHz presence range.
- Glue Comp with slow attack lets vocal phrasing breathe, glues backing.
- Air shelf at 12 kHz brightens vocal without raising sibilance (since dynamic EQ already tames 6 kHz).

## Ops
1. loadDevice: class=Utility position=master-1
2. setDeviceParam: device=Utility param=Gain value=-3
3. loadDevice: class="EQ Eight" position=master-2
4. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
5. setDeviceParam: device="EQ Eight" param="1 Filter Type A" value=highpass
6. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=30
7. setDeviceParam: device="EQ Eight" param="4 Filter On A" value=1
8. setDeviceParam: device="EQ Eight" param="4 Frequency A" value=250
9. setDeviceParam: device="EQ Eight" param="4 Gain A" value=-1.5
10. setDeviceParam: device="EQ Eight" param="4 Q A" value=1.5
11. loadDevice: class="Multiband Dynamics" position=master-3
12. setDeviceParam: device="Multiband Dynamics" param="Above Threshold Mid" value=-12
13. setDeviceParam: device="Multiband Dynamics" param="Above Ratio Mid" value=2.5
14. setDeviceParam: device="Multiband Dynamics" param="Above Threshold High" value=-18
15. setDeviceParam: device="Multiband Dynamics" param="Above Ratio High" value=3
16. loadDevice: class="Glue Compressor" position=master-4
17. setDeviceParam: device="Glue Compressor" param=Threshold value=-12
18. setDeviceParam: device="Glue Compressor" param=Ratio value=2
19. setDeviceParam: device="Glue Compressor" param=Attack value=30
20. setDeviceParam: device="Glue Compressor" param=Release value=0.3
21. loadDevice: class="EQ Eight" position=master-5
22. setDeviceParam: device="EQ Eight" param="5 Filter On A" value=1
23. setDeviceParam: device="EQ Eight" param="5 Frequency A" value=3000
24. setDeviceParam: device="EQ Eight" param="5 Gain A" value=1
25. setDeviceParam: device="EQ Eight" param="8 Filter On A" value=1
26. setDeviceParam: device="EQ Eight" param="8 Filter Type A" value=high-shelf
27. setDeviceParam: device="EQ Eight" param="8 Frequency A" value=12000
28. setDeviceParam: device="EQ Eight" param="8 Gain A" value=2
29. loadDevice: class=Limiter position=master-6
30. setDeviceParam: device=Limiter param=Ceiling value=-1.0
31. setDeviceParam: device=Limiter param=Gain value=3

## Common pitfalls
- Static sibilance cut: makes vocal dull during quiet passages. Use dynamic EQ instead.
- Boosting 3 kHz too much: harsh on sustained vowels.
- Multiband Mid threshold too low: crushes instrumental dynamics, vocal floats unnaturally.
