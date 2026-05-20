---
id: rhodes-keys
title: Rhodes keys (Electric tine + slight chorus + plate reverb)
tags: [keys, rhodes, electric-piano, warm]
synonyms: [rhodes, electric piano, e-piano, tine piano]
intent: shape-production-recipe
related: [lo-fi-keys, lush-pad]
spv: [warm@keys]
---

## Target sound
A clean electric-tine sound with the warm, slightly metallic character of a Fender Rhodes Mark I. Slight chorus motion, plate reverb tail for air. Sits in the mid-register without competing for the bass or the lead's top.

## When to use
User asks for "Rhodes", "Rhodes piano", "electric piano", "e-piano", "warm keys", "jazz keys", "soul keys". Lo-fi hip-hop, neo-soul, deep house, jazz, R&B, downtempo.

## Engineering rationale
- Electric is Live's tine-electric-piano emulation — out-of-the-box musical, unlike Operator/Wavetable.
- Default Electric is already musical, but adding mild chorus injects movement.
- Plate reverb is the canonical EP reverb (since the 70s) — short, bright, controlled.
- HP at 80 Hz cleans up the very low fundamental which on Rhodes is non-musical.
- Light EQ scoop at 300 Hz reduces boxiness that all sampled EPs share.

## Ops (executed in order on the target track)
1. ensureDevice: class=Electric
2. setDeviceParam: device=Electric param="M Decay" value=10
3. setDeviceParam: device=Electric param="M Tine Color" value=0.5
4. setDeviceParam: device=Electric param="F Tine Volume" value=0.7
5. loadDevice: class="EQ Eight" position=after-Electric
6. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
7. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=80
8. setDeviceParam: device="EQ Eight" param="3 Filter On A" value=1
9. setDeviceParam: device="EQ Eight" param="3 Frequency A" value=300
10. setDeviceParam: device="EQ Eight" param="3 Gain A" value=-2
11. loadDevice: class="Chorus-Ensemble" position=after-EQEight
12. setDeviceParam: device="Chorus-Ensemble" param=Amount value=0.25
13. loadDevice: class=Reverb position=after-ChorusEnsemble
14. setDeviceParam: device=Reverb param="Decay Time" value=1400
15. setDeviceParam: device=Reverb param=Predelay value=20
16. setDeviceParam: device=Reverb param="Dry/Wet" value=0.2

## Common pitfalls
- Heavy chorus: turns the Rhodes into an 80s synth-pad lead.
- No reverb at all: feels lifeless. Rhodes needs space.
- Hall reverb: too long for keys. Use plate (~1.5s) for a clear EP tail.
- Cranking M Tine Color all the way: harsh and bell-like, no longer Rhodes-y.
