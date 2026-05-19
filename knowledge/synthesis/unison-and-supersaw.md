---
id: unison-and-supersaw
title: Unison and the supersaw
tags: [synthesis, theory, unison, supersaw, primer]
synonyms: [unison, supersaw, detune, spread, voices, jp-8000, trance-lead]
intent: shape-synthesis
related: [oscillator-fundamentals, wavetable-synthesis-primer, program-a-supersaw-lead]
spv: []
---

## Concept
Unison stacks multiple copies of the same oscillator at slightly detuned pitches, panned across the stereo field. Each voice is slightly out of tune with the others, producing beating that the ear hears as warmth, thickness, and width. The **supersaw** is unison taken to its iconic extreme: 7 detuned sawtooth voices, spread wide, introduced on the Roland JP-8000 in 1996 and now the defining sound of trance, EDM, and modern festival drops.

## Why it matters
A single saw is thin; a 7-voice unison saw is a wall. Unison is how producers turn 1 oscillator into 16 without using 16 oscillators. The trade-off: too much unison muddies bass content and creates phase issues on mono playback. The supersaw recipe — 7 voices, careful detune, stereo spread — became canonical because it threads the needle between fat and washed-out.

## How it sounds
- **Low unison (2-3 voices, small detune <5 cents)**: subtle thickening, "analog warmth" without obvious chorusing.
- **Medium unison (5-7 voices, detune 10-30 cents)**: classic supersaw — wide, lush, anthemic.
- **Extreme unison (16 voices, detune 100 cents, max spread)**: wash, almost noise-like, used for risers and drone textures.
- **Mono unison (Spread 0)**: all voices in the center — fat without width, good for bass.
- **Wide unison on bass (below E2)**: phase cancellation in mono, kick conflict, mud. Avoid.

## How to do it in Live 12
- **Wavetable** is the unison king: up to 16 voices per oscillator, Detune (0-100 cents), Spread (stereo width 0-1), and several unison modes (Classic, Shimmer, Noise, Phase Sync).
- **Drift** has lighter unison — fewer voices, simpler controls — but enough for a usable supersaw.
- **Analog** has 2 OSCs only, so true supersaw isn't native — use Wavetable.
- **Operator** has no unison built in; you'd duplicate the device in a Rack with detune offsets, which is heavy.
- For mono bass thickness, prefer **2-3 unison voices with Spread 0** rather than wide unison + HP filter.

## Common producer recipes
- **Classic supersaw**: Wavetable, OSC1 Basic > Saw, Voices 7, Detune 0.3, Spread 0.6, Unison mode Classic. Filter LP24 8 kHz with gentle envelope. Add Chorus and Hybrid Reverb hall.
- **Hyperpop wash**: 16 voices, Detune 0.7, Spread 1.0, Unison Shimmer. Almost noise. Run through pitch shifter for octave-stack.
- **Mono bass unison**: 3 voices, Detune 0.1, Spread 0.0. Fattens without spreading — sub stays mono.
- **Wide pad unison**: 5 voices on a complex wavetable, Detune 0.2, Spread 0.8, Unison Phase Sync. Wide and stable.
- **Phase issues fix**: if a unison patch disappears in mono, drop Spread to 0.3 and reduce Detune by half.

## Related concepts
[[oscillator-fundamentals]], [[wavetable-synthesis-primer]], [[program-a-supersaw-lead]]
