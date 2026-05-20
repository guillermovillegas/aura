---
id: phonk-cowbell
title: Phonk cowbell (DS Clang or DS Cowbell + plate verb + slap delay)
tags: [drums, cowbell, phonk, memphis]
synonyms: [cowbell, memphis cowbell, phonk bell, phonk ride]
intent: shape-production-recipe
related: [boom-bap-snare, crunchy-perc]
spv: []
---

## Target sound
The clanky, metallic cowbell hit that defines Memphis-rap-derived phonk: a percussive transient with an inharmonic ring, washed in plate reverb with a slapback delay echoing the hit on the off-grid. Tape character on top.

## When to use
User asks for "phonk cowbell", "Memphis cowbell", "phonk bell", "phonk ride", "drift cowbell". Phonk (140 BPM half-time), drift-phonk, Memphis-style hip-hop.

## Engineering rationale
- DS Clang produces metallic inharmonic hits — the right tonal palette for cowbells.
- Plate reverb (medium) is the genre-canonical bell processor.
- Slap delay (one repeat at ~150-250 ms) creates that doubled-cowbell phonk signature.
- HP at 300 Hz removes low rumble (cowbells live above 500 Hz).
- Tape Saturator dirties the high-end so it doesn't sound too clean/modern.

## Ops (executed in order on the target track)
1. ensureDevice: class="Drum Synth Clang"
2. setDeviceParam: device="Drum Synth Clang" param=Pitch value=60
3. setDeviceParam: device="Drum Synth Clang" param="Pitch Decay" value=10
4. setDeviceParam: device="Drum Synth Clang" param=Decay value=300
5. setDeviceParam: device="Drum Synth Clang" param=Timbre value=0.7
6. loadDevice: class="EQ Eight" position=after-DSClang
7. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
8. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=300
9. loadDevice: class=Saturator position=after-EQEight
10. setDeviceParam: device=Saturator param=Drive value=4
11. setDeviceParam: device=Saturator param="Dry/Wet" value=0.5
12. loadDevice: class="Simple Delay" position=after-Saturator
13. setDeviceParam: device="Simple Delay" param="L Time Delay" value=200
14. setDeviceParam: device="Simple Delay" param="R Time Delay" value=200
15. setDeviceParam: device="Simple Delay" param=Feedback value=0
16. setDeviceParam: device="Simple Delay" param="Dry/Wet" value=0.35
17. loadDevice: class=Reverb position=after-SimpleDelay
18. setDeviceParam: device=Reverb param="DecayTime" value=1500
19. setDeviceParam: device=Reverb param="Dry/Wet" value=0.3

## Common pitfalls
- Long decay on the cowbell hit: rings into next hits, blurs the pattern.
- No saturation: too modern/digital. Phonk lives on dirt.
- Heavy feedback on slap delay: turns into a wash, kills the "slap" quality.
- Bright pitch: phonk cowbells live mid-register, not piercing.
