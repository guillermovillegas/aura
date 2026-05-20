---
id: glass-bell
title: Glass bell (Collision mallet + bright + plate reverb)
tags: [bell, mallet, glass, percussion, melodic]
synonyms: [bell, glass bell, mallet, tine bell, chime]
intent: shape-production-recipe
related: [design-fm-bell, program-a-fm-bell]
spv: []
---

## Target sound
A crystalline tone with a fast attack transient, a bright body that decays smoothly, and inharmonic upper partials that give it the "glass" character. Short to medium sustain. Reads as a melodic-percussion element.

## When to use
User asks for "bell", "glass bell", "mallet", "chime", "bell synth". Ambient, future bass, downtempo, lullaby/sleep-aid music, cinematic.

## Engineering rationale
- Collision physically models mallet-struck resonators — it makes real bell tones, not approximations.
- Default Collision is already musical out of the box; we mainly shape decay and brightness.
- Plate reverb (long, bright) is the natural complement — bell + plate = canonical "magic" sound.
- HP at 200 Hz keeps the bell out of the bass register where it has no useful content.

## Ops (executed in order on the target track)
1. ensureDevice: class=Collision
2. setDeviceParam: device=Collision param="Mallet Volume" value=0.8
3. setDeviceParam: device=Collision param="Mallet Stiffness" value=0.6
4. setDeviceParam: device=Collision param="Mallet Noise Amount" value=0.1
5. setDeviceParam: device=Collision param="Resonator Brightness" value=0.7
6. setDeviceParam: device=Collision param="Resonator Decay" value=0.6
7. loadDevice: class="EQ Eight" position=after-Collision
8. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
9. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=200
10. loadDevice: class=Reverb position=after-EQEight
11. setDeviceParam: device=Reverb param="Decay Time" value=2500
12. setDeviceParam: device=Reverb param=Predelay value=25
13. setDeviceParam: device=Reverb param="Dry/Wet" value=0.35

## Common pitfalls
- Resonator Decay too long: bell never dies, rings into every next note.
- Brightness at 100%: harsh and piercing, no longer glass.
- Skipping HP: bell carries low rumble that doesn't belong.
- Hall reverb on a glass bell: too smeared. Plate is canonical.
