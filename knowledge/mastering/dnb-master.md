---
id: dnb-master
title: Drum and bass master (punchy transients, heavy limiting)
tags: [mastering, dnb, drum-and-bass, recipe]
synonyms: [dnb-master, drum-and-bass-master, jungle-master, neurofunk-master]
intent: mastering-vocab
related: [mastering-chain-anatomy, loudness-targets, headroom-and-leveling, transient-shaping-principles]
spv: []
---

## Target master
Aggressive, fast, transient-forward. Snare and reese bass must both punch. Target -8 to -6 LUFS integrated, -1.0 dBTP ceiling, crest factor 7-9 dB. Heavy limiting acceptable; the genre lives loud.

## When to use
User asks for "dnb master", "drum and bass master", "neurofunk master", "jungle master", "make it punchy and loud".

## Engineering rationale
- Multiband Dynamics on the low band controls reese sustain without flattening snare.
- Pre-limiter Glue at slow attack lets the snare transient through, glues the rest.
- Limiter ratio is aggressive — 5-7 dB GR is genre-typical.
- Transient preservation on the snare via the limiter's lookahead.

## Ops
1. loadDevice: class=Utility position=master-1
2. setDeviceParam: device=Utility param=Gain value=-3
3. loadDevice: class="EQ Eight" position=master-2
4. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
5. setDeviceParam: device="EQ Eight" param="1 Filter Type A" value=highpass
6. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=30
7. setDeviceParam: device="EQ Eight" param="5 Filter On A" value=1
8. setDeviceParam: device="EQ Eight" param="5 Frequency A" value=2500
9. setDeviceParam: device="EQ Eight" param="5 Gain A" value=-1
10. loadDevice: class="Multiband Dynamics" position=master-3
11. setDeviceParam: device="Multiband Dynamics" param="Above Threshold Low" value=-12
12. setDeviceParam: device="Multiband Dynamics" param="Above Ratio Low" value=3
13. setDeviceParam: device="Multiband Dynamics" param="Above Threshold Mid" value=-10
14. setDeviceParam: device="Multiband Dynamics" param="Above Ratio Mid" value=2
15. loadDevice: class=Saturator position=master-4
16. setDeviceParam: device=Saturator param=Drive value=2
17. setDeviceParam: device=Saturator param="Dry/Wet" value=0.25
18. loadDevice: class="Glue Compressor" position=master-5
19. setDeviceParam: device="Glue Compressor" param=Threshold value=-8
20. setDeviceParam: device="Glue Compressor" param=Ratio value=2
21. setDeviceParam: device="Glue Compressor" param=Attack value=30
22. setDeviceParam: device="Glue Compressor" param=Release value=0.1
23. loadDevice: class="EQ Eight" position=master-6
24. setDeviceParam: device="EQ Eight" param="8 Filter On A" value=1
25. setDeviceParam: device="EQ Eight" param="8 Filter Type A" value=high-shelf
26. setDeviceParam: device="EQ Eight" param="8 Frequency A" value=12000
27. setDeviceParam: device="EQ Eight" param="8 Gain A" value=2
28. loadDevice: class=Limiter position=master-7
29. setDeviceParam: device=Limiter param=Ceiling value=-1.0
30. setDeviceParam: device=Limiter param=Gain value=5

## Common pitfalls
- Fast attack on Glue: kills snare snap. 30 ms attack preserves the transient.
- Cutting reese sub: the reese needs 50-120 Hz to feel right; tame, do not eliminate.
- Hi-shelf above +3 dB: cymbal hash fatigues the listener within 30 seconds.
