---
id: boom-bap-snare
title: Boom-bap snare (DS Snare + saturator + midrange boost + reverb send)
tags: [drums, snare, boom-bap, hip-hop]
synonyms: [boombap snare, 90s snare, j dilla snare, golden era snare]
intent: shape-production-recipe
related: [phonk-cowbell, jersey-club-kick]
spv: [punchy@drums]
---

## Target sound
A thick, slapping snare with a clear midrange "thwack" around 200-300 Hz, a snappy 5 kHz crack, and a controlled room ambience. The 90s East Coast boom-bap snare — body forward, but with tape compression keeping it musical.

## When to use
User asks for "boom-bap snare", "90s snare", "J Dilla snare", "golden era snare", "Premier snare". Boom-bap, lo-fi hip-hop, jazz-hop, 90s-style hip-hop (85-95 BPM, swung).

## Engineering rationale
- DS Snare produces both noise and tonal body; both are needed.
- Mid boost at 200-300 Hz = the "thwack" that boom-bap is named for.
- Saturator brings tape-grit; modern clean snares don't sound boom-bap.
- Compressor with slow attack lets the transient through but evens the body.
- Reverb at modest wet for room ambience — never long, always cushioned.

## Ops (executed in order on the target track)
1. ensureDevice: class="Drum Synth Snare"
2. setDeviceParam: device="Drum Synth Snare" param=Pitch value=200
3. setDeviceParam: device="Drum Synth Snare" param="Body Decay" value=150
4. setDeviceParam: device="Drum Synth Snare" param="Noise Decay" value=180
5. setDeviceParam: device="Drum Synth Snare" param="Noise Amount" value=0.6
6. loadDevice: class="EQ Eight" position=after-DSSnare
7. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
8. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=80
9. setDeviceParam: device="EQ Eight" param="3 Filter On A" value=1
10. setDeviceParam: device="EQ Eight" param="3 Frequency A" value=250
11. setDeviceParam: device="EQ Eight" param="3 Gain A" value=3
12. setDeviceParam: device="EQ Eight" param="6 Filter On A" value=1
13. setDeviceParam: device="EQ Eight" param="6 Frequency A" value=5000
14. setDeviceParam: device="EQ Eight" param="6 Gain A" value=2
15. loadDevice: class=Saturator position=after-EQEight
16. setDeviceParam: device=Saturator param=Drive value=5
17. setDeviceParam: device=Saturator param="Dry/Wet" value=0.5
18. loadDevice: class=Compressor position=after-Saturator
19. setDeviceParam: device=Compressor param=Threshold value=-16
20. setDeviceParam: device=Compressor param=Ratio value=3
21. setDeviceParam: device=Compressor param=Attack value=15
22. setDeviceParam: device=Compressor param=Release value=120
23. loadDevice: class=Reverb position=after-Compressor
24. setDeviceParam: device=Reverb param="Decay Time" value=900
25. setDeviceParam: device=Reverb param="Dry/Wet" value=0.15

## Common pitfalls
- No midrange boost: snare is thin and modern, no body.
- Too much noise: snare loses tonal pitch, just becomes a hiss.
- Hall reverb: too long. Boom-bap snares live in small rooms.
- Hard limit before compression: kills the smack.
