---
id: warm-pad
title: Warm pad (Wavetable + warm filter + tape saturator)
tags: [synth, pad, warm, vintage]
synonyms: [warm pad, vintage pad, analog pad, soft pad]
intent: shape-production-recipe
related: [lush-pad, design-pad]
spv: [warm@pad]
---

## Target sound
A soft, dark, analog-flavored pad that sits low-mid in the spectrum. Less sparkle than a lush pad, more body. Tape saturation gives it the "vintage" texture. Holds the harmony underneath without pushing forward.

## When to use
User asks for "warm pad", "vintage pad", "analog pad", "soft pad", "70s pad", "underneath pad". Soul, neo-soul, lofi, downtempo, deep house, ambient.

## Engineering rationale
- Wavetable with a less-bright waveform (square or triangle blend) gives a darker fundamental than a saw.
- Slow attack + sustained envelope = pad shape.
- LP filter at ~2 kHz removes the brittle top; that's where the "warm" comes from.
- Tape Saturator (or Saturator in soft-clip) adds even harmonics that read as "analog warmth".
- Light chorus (subtle, not lush) emulates analog detune drift.
- HP at 150 Hz keeps the pad above the bass register.

## Ops (executed in order on the target track)
1. ensureDevice: class=Wavetable
2. setDeviceParam: device=Wavetable param="Osc-1 Wave Pos" value=0.6
3. setDeviceParam: device=Wavetable param="Voice Count" value=3
4. setDeviceParam: device=Wavetable param="Amp Env Attack" value=300
5. setDeviceParam: device=Wavetable param="Amp Env Decay" value=600
6. setDeviceParam: device=Wavetable param="Amp Env Sustain" value=0.8
7. setDeviceParam: device=Wavetable param="Amp Env Release" value=1000
8. setDeviceParam: device=Wavetable param="Filter 1 Frequency" value=2000
9. setDeviceParam: device=Wavetable param="Filter 1 Resonance" value=0.1
10. loadDevice: class="EQ Eight" position=after-Wavetable
11. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
12. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=150
13. loadDevice: class=Saturator position=after-EQEight
14. setDeviceParam: device=Saturator param=Drive value=4
15. setDeviceParam: device=Saturator param="Dry/Wet" value=0.6
16. loadDevice: class="Chorus-Ensemble" position=after-Saturator
17. setDeviceParam: device="Chorus-Ensemble" param=Amount value=0.2
18. loadDevice: class=Reverb position=after-ChorusEnsemble
19. setDeviceParam: device=Reverb param="Decay Time" value=2500
20. setDeviceParam: device=Reverb param=Predelay value=30
21. setDeviceParam: device=Reverb param="Dry/Wet" value=0.3

## Common pitfalls
- Bright filter: warm pad becomes a regular pad. Keep LP at 2 kHz or below.
- No saturation: pad sounds digital and sterile. Saturator is what makes it "warm".
- Lush chorus: turns warm into wide and shimmery. Subtle motion only.
- No HP: pad eats the bass register, mix goes muddy.
