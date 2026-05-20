---
id: pop-master
title: Pop master (Spotify-loud -14 LUFS integrated)
tags: [mastering, pop, streaming, recipe]
synonyms: [pop-master, radio-master, streaming-master, top-40-master]
intent: mastering-vocab
related: [mastering-chain-anatomy, loudness-targets, vocal-pop-master]
spv: []
---

## Target master
Streaming-optimized, vocal-forward, balanced. Target -14 LUFS integrated (Spotify match), -1.0 dBTP ceiling, crest factor 8-10 dB. Vocal sits 3 dB above instrumental average. Bright but not harsh.

## When to use
User asks for "pop master", "Spotify master", "radio master", "modern pop loudness", "streaming-ready master".

## Engineering rationale
- Moderate compression: pop translates on every system, so dynamics are preserved.
- Tonal balance favors slight presence boost at 3 kHz (vocal sweet spot).
- Air shelf at 12 kHz adds shine without sibilance.
- Limiter at modest GR (2-3 dB) to hit -14 LUFS without trashing transients.

## Ops
1. loadDevice: class=Utility position=master-1
2. setDeviceParam: device=Utility param=Gain value=-3
3. loadDevice: class="EQ Eight" position=master-2
4. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
5. setDeviceParam: device="EQ Eight" param="1 Filter Type A" value=highpass
6. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=28
7. setDeviceParam: device="EQ Eight" param="4 Filter On A" value=1
8. setDeviceParam: device="EQ Eight" param="4 Frequency A" value=300
9. setDeviceParam: device="EQ Eight" param="4 Gain A" value=-1
10. setDeviceParam: device="EQ Eight" param="4 Q A" value=1.5
11. loadDevice: class="Multiband Dynamics" position=master-3
12. setDeviceParam: device="Multiband Dynamics" param="Above Threshold Mid" value=-14
13. setDeviceParam: device="Multiband Dynamics" param="Above Ratio Mid" value=2
14. loadDevice: class="Glue Compressor" position=master-4
15. setDeviceParam: device="Glue Compressor" param=Threshold value=-10
16. setDeviceParam: device="Glue Compressor" param=Ratio value=2
17. setDeviceParam: device="Glue Compressor" param=Attack value=10
18. setDeviceParam: device="Glue Compressor" param=Release value=0.3
19. loadDevice: class="EQ Eight" position=master-5
20. setDeviceParam: device="EQ Eight" param="5 Filter On A" value=1
21. setDeviceParam: device="EQ Eight" param="5 Frequency A" value=3000
22. setDeviceParam: device="EQ Eight" param="5 Gain A" value=1
23. setDeviceParam: device="EQ Eight" param="5 Q A" value=1.2
24. setDeviceParam: device="EQ Eight" param="8 Filter On A" value=1
25. setDeviceParam: device="EQ Eight" param="8 Filter Type A" value=high-shelf
26. setDeviceParam: device="EQ Eight" param="8 Frequency A" value=12000
27. setDeviceParam: device="EQ Eight" param="8 Gain A" value=2
28. loadDevice: class=Limiter position=master-6
29. setDeviceParam: device=Limiter param=Ceiling value=-1.0
30. setDeviceParam: device=Limiter param=Gain value=3

## Common pitfalls
- Pushing past -10 LUFS: Spotify will normalize down, leaving you with squashed dynamics for no playback benefit.
- Boosting 3 kHz too much: vocal becomes harsh and ear-fatiguing.
- Skipping multiband: pop mixes vary across frequencies and benefit from band-specific control.
