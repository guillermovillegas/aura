---
id: drill-808-glide
title: Drill 808 with glide (Operator sub + portamento + saturation)
tags: [bass, 808, drill, glide]
synonyms: [drill bass, sliding 808, glide 808, UK drill bass]
intent: shape-production-recipe
related: [808, sub-bass]
spv: []
---

## Target sound
An 808-style sub bass with monophonic portamento between notes — that "sliding" character is the defining signature of UK drill and NY drill basses. Each new note glides from the previous pitch over ~80-200 ms. Heavy saturation makes it audible on phones.

## When to use
User asks for "drill 808", "drill bass", "sliding 808", "UK drill bass", "NY drill bass", "Pop Smoke bass", "glide bass". Drill (140-145 BPM, half-time feel), drill-influenced hip-hop.

## Engineering rationale
- Mono + glide turns sequential notes into a continuous melodic line — that's the drill voice.
- Glide too short = the slide isn't audible. Too long = sluggish on faster patterns. 100-150 ms is the sweet spot.
- Without saturation, the 808 has no perceived bass on consumer playback (same as 808 recipe).
- HP at 25 Hz cleans subsonic; LP at 7 kHz tames saturator harshness.

## Ops (executed in order on the target track)
1. ensureDevice: class=Operator
2. setDeviceParam: device=Operator param=Algorithm value=1
3. setDeviceParam: device=Operator param="Osc-A Wave" value=0
4. setDeviceParam: device=Operator param=Transpose value=-24
5. setDeviceParam: device=Operator param="Pitch Env Amount" value=8
6. setDeviceParam: device=Operator param="Pitch Env Decay" value=60
7. setDeviceParam: device=Operator param=Voices value=1
8. setDeviceParam: device=Operator param=Glide value=1
9. setDeviceParam: device=Operator param="Glide Time" value=120
10. loadDevice: class=Saturator position=after-Operator
11. setDeviceParam: device=Saturator param=Drive value=8
12. setDeviceParam: device=Saturator param="Dry/Wet" value=0.6
13. loadDevice: class="EQ Eight" position=after-Saturator
14. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
15. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=25
16. setDeviceParam: device="EQ Eight" param="8 Filter On A" value=1
17. setDeviceParam: device="EQ Eight" param="8 Frequency A" value=7000
18. loadDevice: class=Compressor position=after-EQEight
19. setDeviceParam: device=Compressor param=Threshold value=-12
20. setDeviceParam: device=Compressor param=Ratio value=3
21. setDeviceParam: device=Compressor param=Attack value=8
22. setDeviceParam: device=Compressor param=Release value=100

## Common pitfalls
- Polyphonic mode: glide doesn't work without mono — each new note plays separately, no slide.
- Glide on every drill MIDI note: drill patterns use legato to control which notes slide. Compose with legato-aware writing.
- Same settings as regular 808: drill needs the slide character; without it, it's just a trap 808.
- No saturation: drill 808 disappears on the playback most of the audience uses.
