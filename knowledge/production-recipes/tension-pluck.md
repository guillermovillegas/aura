---
id: tension-pluck
title: Tension pluck (Tension string + medium pluck + delay)
tags: [strings, pluck, acoustic, melodic]
synonyms: [string pluck, guitar pluck, kalimba, harp]
intent: shape-production-recipe
related: [design-pluck, house-pluck]
spv: []
---

## Target sound
A plucked-string tone with the physical character of a kalimba, harp, or finger-picked acoustic guitar. Soft attack, medium-fast decay with audible string resonance, no sustain. Ideal for delicate melodic fills.

## When to use
User asks for "string pluck", "guitar pluck", "kalimba", "harp", "acoustic pluck". Acoustic indie, downtempo, lo-fi, cinematic, sound design.

## Engineering rationale
- Tension is Live's physical-modelling string synth — produces real string acoustics, not synth approximations.
- Default Tension is already a usable pluck; we mainly tune the body resonance and excitation.
- Medium pluck stiffness gives kalimba/harp character; stiff = guitar; soft = nylon/harp.
- Quarter-note delay at low feedback adds melodic motion without crowding.
- HP at 100 Hz cuts low rumble that the physical model produces but isn't musical.

## Ops (executed in order on the target track)
1. ensureDevice: class=Tension
2. setDeviceParam: device=Tension param="Excitator Type" value=2
3. setDeviceParam: device=Tension param="Pluck Stiffness" value=0.5
4. setDeviceParam: device=Tension param="String Decay" value=0.7
5. setDeviceParam: device=Tension param="Body Type" value=1
6. setDeviceParam: device=Tension param="Body Size" value=0.6
7. loadDevice: class="EQ Eight" position=after-Tension
8. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
9. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=100
10. loadDevice: class="Ping Pong Delay" position=after-EQEight
11. setDeviceParam: device="Ping Pong Delay" param="Beat Delay" value=8
12. setDeviceParam: device="Ping Pong Delay" param=Feedback value=0.25
13. setDeviceParam: device="Ping Pong Delay" param="Dry/Wet" value=0.2
14. loadDevice: class=Reverb position=after-PingPongDelay
15. setDeviceParam: device=Reverb param="Decay Time" value=1800
16. setDeviceParam: device=Reverb param="Dry/Wet" value=0.2

## Common pitfalls
- String Decay = 1: string rings forever, muddies polyphonic passages.
- High feedback on delay: turns the pluck into a wash, kills the articulation.
- Heavy reverb: same problem as delay feedback — kills the dry pluck character.
- Wrong excitator type: bow excitation produces sustained string, not pluck.
