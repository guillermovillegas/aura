---
id: riser-fx
title: Riser / uplifter (build-up tension sweep)
tags: [fx, transition, riser, build, arrangement, noise]
synonyms: [riser, uplifter, build-up fx, sweep up, tension riser, white noise riser, build sweep]
intent: shape-production-recipe
related: [build-up-construction, tension-and-release-curves, drop-techniques, spacey]
spv: [spacey]
---

## Target sound
A sustained noise/tone that rises in brightness, pitch, and volume across the 1-2 bars before a drop, smearing into the downbeat on a long reverb tail. The universal EDM/pop transition that signals "here it comes" and makes the drop hit harder by contrast.

## When to use
User asks for "a riser", "build into the drop", "uplifter", "tension sweep", "something rising before the chorus". Insert an Operator (or Wavetable) on a MIDI track first, then apply this recipe and automate the sweep.

## Engineering rationale
- A riser is mostly MOTION, not a static sound: the tension comes from the filter opening, pitch climbing, and level swelling — all automated over the build.
- Start the Auto Filter low (~400 Hz) so there's headroom to open into; the upward sweep is the payload.
- A long reverb tail (~4 s) lets the riser bloom and overlap the downbeat, gluing the transition.
- The energy should peak exactly on the drop's "1", then cut — silence/contrast is what makes the drop land.

## Ops (executed in order on the target track)
1. ensureDevice: class=Operator
2. loadDevice: class="Auto Filter" position=after-Operator
3. setDeviceParam: device="Auto Filter" param=Frequency value=400
4. setDeviceParam: device="Auto Filter" param=Resonance value=0.3
5. loadDevice: class=Reverb position=after-AutoFilter
6. setDeviceParam: device=Reverb param=DecayTime value=4000
7. setDeviceParam: device=Reverb param="Dry/Wet" value=0.35

## After the recipe (the riser IS the automation)
- Hold one long note (or set Operator's Osc to noise for a white-noise riser) across the build bars.
- Automate Auto Filter `Frequency` from ~200 up to ~16000 over the 1-2 bars before the drop with `writeAutomation` (curve "exponential" for the classic accelerating rise).
- Ride the track volume up over the same span and cut it on the drop's downbeat.
- Optional: pair with a reverse-cymbal sample and a snare roll for a fuller build.

## Common pitfalls
- A flat, un-automated riser does nothing — the sweep is the entire effect.
- Letting it ring through the drop: cut the riser on the "1" so the drop has contrast.
- Too much reverb with no level automation: a wash with no sense of rising tension.
