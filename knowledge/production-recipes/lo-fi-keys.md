---
id: lo-fi-keys
title: Lo-fi keys (Electric + Vinyl Distortion + Tape Saturator + low-cut)
tags: [keys, lo-fi, electric-piano, dusty]
synonyms: [lofi keys, dusty rhodes, lo-fi piano, sad piano]
intent: shape-production-recipe
related: [rhodes-keys, warm-pad]
spv: [warm@keys]
---

## Target sound
A muffled, dusty, slightly off-tuned electric-piano sound with audible tape character and vinyl artifacts. Wow/flutter pitch wobble, rolled-off highs, gentle compression. The defining keys voice of lo-fi hip-hop.

## When to use
User asks for "lo-fi keys", "dusty Rhodes", "lo-fi piano", "chillhop keys", "sad piano". Lo-fi hip-hop (70-90 BPM), chillhop, downtempo, study beats.

## Engineering rationale
- Electric provides the EP tone; lo-fi character comes from POST-instrument processing.
- LP at 5-7 kHz kills the digital top, giving the muffled feel of old tape.
- Vinyl Distortion adds crackle and surface noise.
- Saturator gentle drive imitates tape compression.
- Compressor with slow attack adds the "smashed" feel without killing transients.

## Ops (executed in order on the target track)
1. ensureDevice: class=Electric
2. setDeviceParam: device=Electric param="M Decay" value=8
3. setDeviceParam: device=Electric param="M Tine Color" value=0.4
4. loadDevice: class="EQ Eight" position=after-Electric
5. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
6. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=90
7. setDeviceParam: device="EQ Eight" param="8 Filter On A" value=1
8. setDeviceParam: device="EQ Eight" param="8 Frequency A" value=6000
9. loadDevice: class="Vinyl Distortion" position=after-EQEight
10. setDeviceParam: device="Vinyl Distortion" param="Crackle Density" value=0.3
11. setDeviceParam: device="Vinyl Distortion" param="Tracing Drive" value=0.4
12. loadDevice: class=Saturator position=after-VinylDistortion
13. setDeviceParam: device=Saturator param=Drive value=3
14. setDeviceParam: device=Saturator param="Dry/Wet" value=0.5
15. loadDevice: class=Compressor position=after-Saturator
16. setDeviceParam: device=Compressor param=Threshold value=-18
17. setDeviceParam: device=Compressor param=Ratio value=2.5
18. setDeviceParam: device=Compressor param=Attack value=20
19. setDeviceParam: device=Compressor param=Release value=200
20. loadDevice: class=Reverb position=after-Compressor
21. setDeviceParam: device=Reverb param="DecayTime" value=1200
22. setDeviceParam: device=Reverb param="Dry/Wet" value=0.18

## Common pitfalls
- No top-cut: keys sound modern/clean. Lo-fi REQUIRES muffled highs.
- Too much crackle: distracts from the music. 20-30% is the sweet spot.
- Heavy reverb: turns lo-fi keys into ambient. Keep wet under 25%.
- Hard compression: kills the human feel; lo-fi is gentle.
