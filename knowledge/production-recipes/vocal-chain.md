---
id: vocal-chain
title: Lead vocal chain (EQ + compression + presence + space)
tags: [vocal, vocals, mixing, lead, chain]
synonyms: [vocal chain, vocal processing, mix the vocal, lead vocal chain, radio vocal, vocal mix]
intent: shape-production-recipe
related: [intimate, airy, vintage, de-ess, vocal-mixing]
spv: []
---

## Target sound
A clean, present, upfront lead vocal that sits on top of the mix without harshness or mud. High-passed off the proximity rumble, scooped where it boxes, lifted in the presence band so consonants cut, with a touch of air on top, glued by gentle compression, and placed in a small space with a short verb + slap. Radio/pop-ready.

## When to use
User asks to "mix the vocal", "vocal chain", "make the vocal sit", "clean up the vocal", "vocal processing", "lead vocal". Apply to an EXISTING audio track that already holds the vocal — this is a mixing chain, not an instrument insert.

## Engineering rationale
- High-pass at ~90 Hz: nothing musical lives below that on a vocal; it only eats headroom and mud.
- Dip ~400-500 Hz: the "boxy/honky" build-up most vocals share. A few dB out opens the mix.
- Presence lift ~4.5 kHz: where intelligibility and consonant clarity live.
- Air shelf ~12 kHz: a gentle +2 adds "expensive" sheen without sibilance.
- Compression (3:1, medium attack) levels the performance so quiet syllables stay audible.
- Short reverb + low-feedback delay create depth without washing out the lyric.
- De-essing belongs after the presence boost — see pitfalls.

## Ops (executed in order on the target track)
1. loadDevice: class="EQ Eight"
2. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
3. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=90
4. setDeviceParam: device="EQ Eight" param="4 Gain A" value=-3
5. setDeviceParam: device="EQ Eight" param="4 Frequency A" value=450
6. setDeviceParam: device="EQ Eight" param="7 Gain A" value=3
7. setDeviceParam: device="EQ Eight" param="7 Frequency A" value=4500
8. setDeviceParam: device="EQ Eight" param="8 Gain A" value=2
9. setDeviceParam: device="EQ Eight" param="8 Frequency A" value=12000
10. loadDevice: class=Compressor position=after-EQEight
11. setDeviceParam: device=Compressor param=Threshold value=-18
12. setDeviceParam: device=Compressor param=Ratio value=3
13. setDeviceParam: device=Compressor param=Attack value=10
14. setDeviceParam: device=Compressor param=Release value=80
15. loadDevice: class=Reverb position=after-Compressor
16. setDeviceParam: device=Reverb param=DecayTime value=1800
17. setDeviceParam: device=Reverb param="Dry/Wet" value=0.12
18. loadDevice: class="Ping Pong Delay" position=after-Reverb
19. setDeviceParam: device="Ping Pong Delay" param="Dry/Wet" value=0.12

## Common pitfalls
- Skipping the high-pass: low rumble and plosives muddy the whole mix.
- Over-compressing (high ratio + fast attack): squashes the life out of the take and pumps on plosives.
- Drowning the lyric in reverb: keep Dry/Wet low — depth, not wash. Push the verb/delay to a return track if you want more without burying the words.
- Sibilance after the air shelf: if the +12 kHz brings up the "ess", add a narrow EQ Eight dynamic band (or Multiband Dynamics) around 6-8 kHz to de-ess — don't just pull the whole top down.
