---
id: lush-pad
title: Lush pad (Wavetable + big unison + slow attack + hall reverb)
tags: [synth, pad, ambient, lush]
synonyms: [pad, lush pad, ambient pad, atmospheric pad, big pad]
intent: shape-production-recipe
related: [design-pad, program-a-pad, warm-pad]
spv: [warm@pad]
---

## Target sound
A wide, slow-moving harmonic blanket with a long attack and even longer release. Fills the stereo field, sits behind the lead, never demands attention but its absence is felt immediately. The harmonic glue of ambient, downtempo, and atmospheric drops.

## When to use
User asks for "pad", "lush pad", "ambient pad", "atmospheric pad", "big pad", "background harmonies". Ambient, deep house breakdowns, melodic techno, cinematic.

## Engineering rationale
- Slow attack (>200 ms) is the defining envelope shape — anything faster reads as "synth" not "pad".
- Wavetable's morphing oscillators add slow movement to an otherwise static held note.
- Wide unison (5-7 voices, big detune) creates the chorus-like thickness.
- Hall reverb with long predelay separates the pad from the source — gives the soundstage depth.
- HP at 200 Hz keeps the pad out of the bass register, which is critical for not muddying the low end.

## Ops (executed in order on the target track)
1. ensureDevice: class=Wavetable
2. setDeviceParam: device=Wavetable param="Osc-1 Wave Pos" value=0.4
3. setDeviceParam: device=Wavetable param="Osc-1 Effect Mode" value=2
4. setDeviceParam: device=Wavetable param="Osc-1 Effect 1" value=0.5
5. setDeviceParam: device=Wavetable param="Voice Count" value=7
6. setDeviceParam: device=Wavetable param="Amp Env Attack" value=400
7. setDeviceParam: device=Wavetable param="Amp Env Decay" value=800
8. setDeviceParam: device=Wavetable param="Amp Env Sustain" value=0.8
9. setDeviceParam: device=Wavetable param="Amp Env Release" value=1500
10. setDeviceParam: device=Wavetable param="Filter 1 Frequency" value=3000
11. loadDevice: class="EQ Eight" position=after-Wavetable
12. setDeviceParam: device="EQ Eight" param="1 Filter On A" value=1
13. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=200
14. loadDevice: class="Chorus-Ensemble" position=after-EQEight
15. setDeviceParam: device="Chorus-Ensemble" param=Amount value=0.5
16. loadDevice: class="Hybrid Reverb" position=after-ChorusEnsemble
17. setDeviceParam: device="Hybrid Reverb" param="Decay Time" value=5000
18. setDeviceParam: device="Hybrid Reverb" param=Predelay value=40
19. setDeviceParam: device="Hybrid Reverb" param="Dry/Wet" value=0.4

## Common pitfalls
- Fast attack: makes the pad punchy — wrong feel. Pads breathe in.
- No HP: pad eats the entire low-end, mix sounds muddy and undefined.
- Mono pad: pads must be wide. If a single voice, add chorus + stereo widening.
- Bright filter: pads sit BEHIND the lead. If the pad cuts through, it's too bright.
