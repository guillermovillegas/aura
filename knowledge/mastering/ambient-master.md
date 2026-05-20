---
id: ambient-master
title: Ambient master (preserve dynamics, gentle limiting only)
tags: [mastering, ambient, dynamic, recipe]
synonyms: [ambient-master, drone-master, soundscape-master, atmospheric-master]
intent: mastering-vocab
related: [mastering-chain-anatomy, loudness-targets, dynamic-range, evolving-textural]
spv: []
---

## Target master
Wide dynamic range, no audible compression, no limiter pumping. Target -18 to -14 LUFS integrated (Apple Sound Check territory), -1.0 dBTP ceiling, crest factor 14-18 dB. Headroom 12-14 dB acceptable.

## When to use
User asks for "ambient master", "soundscape master", "drone master", "preserve dynamics", "no compression master".

## Engineering rationale
- Ambient lives in dynamics; compression kills the genre's intent.
- The chain is corrective EQ and gentle limiting only.
- Saturator at very low drive for subtle harmonic enrichment, no character coloring.
- The Limiter Gain stays low (1-2 dB) just to catch occasional peaks.

## Ops
1. loadDevice: class=Utility position=master-1
2. setDeviceParam: device=Utility param=Gain value=-2
3. loadDevice: class="EQ Eight" position=master-2
4. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
5. setDeviceParam: device="EQ Eight" param="1 Filter Type A" value=highpass
6. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=20
7. setDeviceParam: device="EQ Eight" param="4 Filter On A" value=1
8. setDeviceParam: device="EQ Eight" param="4 Frequency A" value=400
9. setDeviceParam: device="EQ Eight" param="4 Gain A" value=-0.5
10. setDeviceParam: device="EQ Eight" param="4 Q A" value=1.5
11. loadDevice: class=Saturator position=master-3
12. setDeviceParam: device=Saturator param=Type value="Soft Sine"
13. setDeviceParam: device=Saturator param=Drive value=1
14. setDeviceParam: device=Saturator param="Dry/Wet" value=0.15
15. loadDevice: class="EQ Eight" position=master-4
16. setDeviceParam: device="EQ Eight" param="8 Filter On A" value=1
17. setDeviceParam: device="EQ Eight" param="8 Filter Type A" value=high-shelf
18. setDeviceParam: device="EQ Eight" param="8 Frequency A" value=12000
19. setDeviceParam: device="EQ Eight" param="8 Gain A" value=1
20. loadDevice: class=Limiter position=master-5
21. setDeviceParam: device=Limiter param=Ceiling value=-1.0
22. setDeviceParam: device=Limiter param=Gain value=1
23. setDeviceParam: device=Limiter param=Lookahead value=3

## Common pitfalls
- Using Glue Comp: the slow swells lose their breath. Skip bus compression.
- Limiter Gain above 2: ambient peaks are the whole point; clamping them kills the form.
- Aggressive HP: ambient drones often have meaningful sub-30 Hz content; 20 Hz HP only.
