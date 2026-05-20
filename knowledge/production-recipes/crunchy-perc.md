---
id: crunchy-perc
title: Crunchy percussion (Drum Synth + Erosion + tight EQ)
tags: [drums, percussion, crunchy, texture]
synonyms: [crunchy perc, dusty perc, gritty perc, lofi perc]
intent: shape-production-recipe
related: [phonk-cowbell, boom-bap-snare]
spv: [punchy@drums]
---

## Target sound
A short, bright, gritty percussion hit — a shaker, tambourine, or rim with audible texture from Erosion's noise modulation. Sits in the upper-mid range without sub content. Adds movement and grit to a beat without taking up space.

## When to use
User asks for "crunchy perc", "dusty perc", "gritty perc", "lofi percussion", "textured perc". Lo-fi hip-hop, downtempo, IDM, experimental, beat tapes.

## Engineering rationale
- DS FM produces metallic / shaker-adjacent tones from FM synthesis — no samples needed.
- Erosion adds noise modulation to the spectrum, creating the "crunch".
- Tight EQ band-passes the perc into the 1-6 kHz region where it lives (everything above is fizz; everything below is rumble).
- Short decay keeps the perc as a percussive accent, not a tonal element.

## Ops (executed in order on the target track)
1. ensureDevice: class="Drum Synth FM"
2. setDeviceParam: device="Drum Synth FM" param=Pitch value=72
3. setDeviceParam: device="Drum Synth FM" param=Decay value=150
4. setDeviceParam: device="Drum Synth FM" param="Modulation Amount" value=0.7
5. loadDevice: class=Erosion position=after-DSFM
6. setDeviceParam: device=Erosion param=Amount value=0.4
7. setDeviceParam: device=Erosion param=Frequency value=3000
8. setDeviceParam: device=Erosion param=Width value=2
9. loadDevice: class="EQ Eight" position=after-Erosion
10. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
11. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=800
12. setDeviceParam: device="EQ Eight" param="8 Filter On A" value=1
13. setDeviceParam: device="EQ Eight" param="8 Frequency A" value=8000
14. loadDevice: class=Saturator position=after-EQEight
15. setDeviceParam: device=Saturator param=Drive value=3
16. setDeviceParam: device=Saturator param="Dry/Wet" value=0.4
17. loadDevice: class=Compressor position=after-Saturator
18. setDeviceParam: device=Compressor param=Threshold value=-18
19. setDeviceParam: device=Compressor param=Ratio value=3
20. setDeviceParam: device=Compressor param=Attack value=5
21. setDeviceParam: device=Compressor param=Release value=80

## Common pitfalls
- No HP: low rumble eats headroom that the kick needs.
- Erosion too high: turns the perc into pure noise, no pitch character left.
- Long decay: perc becomes a sustained tone, no longer percussion.
- Wide-stereo perc: ungroups against the rest of the kit. Keep mono or narrow.
