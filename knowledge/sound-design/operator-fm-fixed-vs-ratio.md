---
id: operator-fm-fixed-vs-ratio
title: Operator's Fixed vs ratio mode for modulator oscillators
tags: [sound-design, operator, fm, synthesis]
synonyms: [operator fixed mode, fm ratio, modulator pitch tracking, fm not tracking, fixed frequency modulator]
intent: shape-sound-design
related: [program-a-fm-bell, design-fm-bell, parameter-modulation]
spv: []
source_channel: "SadowickProduction"
source_video_url: "https://www.youtube.com/watch?v=uu_fDZcfg3s"
source_video_title: "Ableton Live Ultimate Course 25 - Operator"
---

## What this teaches
Each oscillator (A, B, C, D) in Operator has a **Fixed** toggle. When Fixed is off, the oscillator's frequency is a *ratio* of the played note — multiplying or dividing the keyboard pitch. When Fixed is on, the oscillator runs at an absolute frequency in Hz regardless of which key is played. For FM synthesis to produce musically coherent results, modulators should generally use ratio mode; for inharmonic noise/bell/atonal textures, Fixed mode is the right call.

## Why it matters
A Fixed modulator at 200 Hz modulating a played-pitch carrier produces wildly different timbres at every key — the sidebands shift unpredictably. A ratio-mode modulator scales with the carrier, so the timbre stays consistent across the keyboard. This is the single most common Operator confusion: an FM patch sounds great on C3 and broken on G3 because a modulator is Fixed when it shouldn't be.

## How to do it in Live 12 stock devices
1. Load **Operator**. Click oscillator B (or any modulator). Note the **Fixed** toggle in its panel.
2. **For musical FM (bell, e-piano, bass)**: leave Fixed off. Set the Coarse ratio (e.g. 2 = one octave up, 3 = octave + fifth, 7 = seventh). Integer ratios give harmonic timbres; fractional ratios give inharmonic.
3. **For atonal sound design (bell partials, metallic textures, noise-bed)**: turn Fixed on. Set frequency directly in Hz (e.g. 437 Hz for an inharmonic partial).
4. To verify across the keyboard: play C2, C3, C4, C5. Ratio mode should produce the *same* timbre transposed; Fixed mode will produce different timbres per key.
5. For an FM bell, try carrier A as sine, B as sine modulator at ratio 3.5 or 7.0, modulation index 30-60%. The non-integer ratio produces the inharmonic bell partials without needing Fixed mode.

## When to use
- Ratio mode: any pitched patch — basses, leads, pads, e-pianos, bells you want to play melodically.
- Fixed mode: bell partials with deliberately inharmonic content; noise/atmosphere patches; one-shot percussion where pitch isn't tracked.

## Pitfalls
- Fixed mode on the carrier of a melodic patch — the synth doesn't respond to MIDI pitch at all.
- Integer ratios produce harmonic but bland FM; non-integer ratios (3.5, 7.0, 11.0) are usually more musical for bells and digital tines.
- Modulation index too high collapses the patch into noise. Stay in 20-80% range for tonal FM; cross into noise territory deliberately.

## Source
Sadowick Production — Operator tutorial. https://www.youtube.com/watch?v=uu_fDZcfg3s
