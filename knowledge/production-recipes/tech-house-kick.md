---
id: tech-house-kick
title: Tech house kick (punchy, tight body, sub fundamental)
tags: [drums, kick, tech-house, punch]
synonyms: [house kick, club kick, four-on-floor kick, punchy kick]
intent: shape-production-recipe
related: [program-a-kick-from-scratch, sub-bass, low-end-mono]
spv: [punchy@drums]
---

## Target sound
A short, dry, punchy kick with audible click on top, tight body around 60-80 Hz, and minimal tail. Sits on the grid at four-on-the-floor without ringing into the next beat. The defining element of tech house.

## When to use
User asks for "tech house kick", "club kick", "four on floor", "punchy kick", "house kick". Tech house, deep house, minimal techno, melodic house.

## Engineering rationale
- DS Kick gives a usable kick straight out of the box (unlike sample-free instruments).
- Drum Buss adds the analog-style "boom" body without a separate sub-layer.
- Saturator brings harmonic excitement that translates on small speakers.
- EQ Eight kills sub-30 Hz rumble (wastes headroom; club PA can't reproduce it) and tames any 200-400 Hz mud.
- Tight body = short tail = no clashing with the bass at the same frequencies.

## Ops (executed in order on the target track)
1. ensureDevice: class="Drum Synth Kick"
2. setDeviceParam: device="Drum Synth Kick" param=Pitch value=48
3. setDeviceParam: device="Drum Synth Kick" param="Pitch Decay" value=20
4. setDeviceParam: device="Drum Synth Kick" param=Decay value=400
5. loadDevice: class="Drum Buss" position=after-DSKick
6. setDeviceParam: device="Drum Buss" param=Drive value=4
7. setDeviceParam: device="Drum Buss" param="Boom Amt" value=0.5
8. setDeviceParam: device="Drum Buss" param=Transients value=0.3
9. loadDevice: class=Saturator position=after-DrumBuss
10. setDeviceParam: device=Saturator param=Drive value=3
11. setDeviceParam: device=Saturator param="Dry/Wet" value=0.4
12. loadDevice: class="EQ Eight" position=after-Saturator
13. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
14. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=30
15. setDeviceParam: device="EQ Eight" param="4 Filter On A" value=1
16. setDeviceParam: device="EQ Eight" param="4 Frequency A" value=300
17. setDeviceParam: device="EQ Eight" param="4 Gain A" value=-2

## Common pitfalls
- Too much Boom: kick rings into the next downbeat, blurs the groove.
- No HP: leaves DC offset and sub-30 rumble that nobody hears but eats headroom.
- Heavy reverb: tech-house kicks are dry. Save reverb for sends, never on the kick itself.
- Pitching too low: at sub-40 Hz the click disappears and the kick goes invisible on phone speakers.
