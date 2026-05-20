---
id: house-pluck
title: House pluck (short envelope + delay-driven groove)
tags: [synth, pluck, house, deep-house]
synonyms: [house stab, deep house pluck, plucky synth, dub pluck]
intent: shape-production-recipe
related: [design-pluck, program-a-pluck, bright-stab]
spv: [plucky@synth]
---

## Target sound
A short, percussive synth note with a fast attack and very fast decay. Bouncy on its own, becomes a groove element once dotted-eighth delay enters. The defining melodic figure of deep house and modern house.

## When to use
User asks for "house pluck", "deep house pluck", "plucky synth", "dub-style stab", "house stab". Deep house, tech house, garage, melodic house.

## Engineering rationale
- Pluck = very short envelope (attack <5 ms, decay 100-300 ms, no sustain).
- A bare instrument plays as a sustained note — totally wrong feel. The envelope is the shaping.
- Wavetable sine + small saw blend gives a warm pluck without harshness.
- Dotted-eighth ping-pong delay is the house-pluck signature — turns one note into a syncopated phrase.
- Plate reverb at low wet adds air without smearing the note's attack.

## Ops (executed in order on the target track)
1. ensureDevice: class=Wavetable
2. setDeviceParam: device=Wavetable param="Osc-1 Wave Pos" value=0
3. setDeviceParam: device=Wavetable param="Voice Count" value=1
4. setDeviceParam: device=Wavetable param="Amp Env Attack" value=2
5. setDeviceParam: device=Wavetable param="Amp Env Decay" value=180
6. setDeviceParam: device=Wavetable param="Amp Env Sustain" value=0
7. setDeviceParam: device=Wavetable param="Amp Env Release" value=120
8. setDeviceParam: device=Wavetable param="Filter 1 Frequency" value=2500
9. setDeviceParam: device=Wavetable param="Filter 1 Resonance" value=0.2
10. loadDevice: class="EQ Eight" position=after-Wavetable
11. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
12. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=120
13. loadDevice: class="Ping Pong Delay" position=after-EQEight
14. setDeviceParam: device="Ping Pong Delay" param="Beat Delay" value=6
15. setDeviceParam: device="Ping Pong Delay" param=Feedback value=0.35
16. setDeviceParam: device="Ping Pong Delay" param="Dry/Wet" value=0.3
17. loadDevice: class=Reverb position=after-PingPongDelay
18. setDeviceParam: device=Reverb param="Decay Time" value=900
19. setDeviceParam: device=Reverb param="Dry/Wet" value=0.15

## Common pitfalls
- Sustain >0: kills the pluck feel; it becomes a sustained synth note.
- Filter wide open: brittle, harsh top. Pluck around 2-3 kHz cuts the highest partials.
- Straight-eighth delay: just doubles every note. Dotted-eighth or triplet ties create the groove.
- Heavy reverb: smears the attack, defeats the percussive character.
