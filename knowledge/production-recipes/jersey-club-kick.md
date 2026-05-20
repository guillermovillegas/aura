---
id: jersey-club-kick
title: Jersey club kick (DS Kick + bed-squeak pattern setup + saturation)
tags: [drums, kick, jersey-club, club]
synonyms: [jersey kick, bed squeak kick, club kick]
intent: shape-production-recipe
related: [tech-house-kick, boom-bap-snare]
spv: [punchy@drums]
---

## Target sound
A short, snappy kick that's tighter and more "ticky" than a tech-house kick — needs to articulate the rapid 16th-note "bed squeak" patterns (kick on 1, "& of 2", 4, "& of 4") without ringing. Audible click is essential.

## When to use
User asks for "jersey club kick", "bed-squeak kick", "club kick", "Jersey kick", "Baltimore club kick". Jersey club, Baltimore club, Philly club, ballroom.

## Engineering rationale
- Jersey kick pattern is dense 16ths — any sustain on the kick blurs the pattern.
- Higher pitch than tech-house kick (the click "tick" matters more than the body).
- Saturator brings the click harmonics so they cut through on phone speakers (where most jersey-club is consumed).
- Short decay (200 ms) prevents kick smearing across the rapid pattern.
- The "bed squeak" sample sits in a separate pad or layer — this recipe shapes the kick voice only.

## Ops (executed in order on the target track)
1. ensureDevice: class="Drum Synth Kick"
2. setDeviceParam: device="Drum Synth Kick" param=Pitch value=52
3. setDeviceParam: device="Drum Synth Kick" param="Pitch Decay" value=15
4. setDeviceParam: device="Drum Synth Kick" param=Decay value=200
5. setDeviceParam: device="Drum Synth Kick" param="Noise Amount" value=0.3
6. loadDevice: class=Saturator position=after-DSKick
7. setDeviceParam: device=Saturator param=Drive value=6
8. setDeviceParam: device=Saturator param="Dry/Wet" value=0.6
9. loadDevice: class="EQ Eight" position=after-Saturator
10. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
11. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=40
12. setDeviceParam: device="EQ Eight" param="5 Filter On A" value=1
13. setDeviceParam: device="EQ Eight" param="5 Frequency A" value=2000
14. setDeviceParam: device="EQ Eight" param="5 Gain A" value=2
15. loadDevice: class=Compressor position=after-EQEight
16. setDeviceParam: device=Compressor param=Threshold value=-14
17. setDeviceParam: device=Compressor param=Ratio value=4
18. setDeviceParam: device=Compressor param=Attack value=1
19. setDeviceParam: device=Compressor param=Release value=80

## Common pitfalls
- Tech-house kick settings: too deep, body smears the rapid 16ths.
- No mid-presence boost: kick disappears under the snare pattern.
- Long compressor release: kills the snap on the next kick hit.
- Adding reverb directly on the kick: blurs every 16th.
