---
id: physical-modeling-primer
title: Physical modeling synthesis primer
tags: [synthesis, theory, physical-modeling, primer]
synonyms: [physical-modeling, karplus-strong, exciter-resonator, modal-synthesis, string-model]
intent: shape-synthesis
related: [tension, collision, granular-synthesis-primer, subtractive-vs-fm-decision]
spv: []
---

## Concept
Physical modeling synthesis simulates the physics of an acoustic instrument rather than reproducing its sound from waveforms. The general topology is **exciter → resonator**: an exciter (a bow scraping, a hammer striking, a breath rushing) provides energy into a resonator (a string, a tube, a plate, a membrane) which vibrates according to its physical properties (length, tension, stiffness, damping, material). Karplus-Strong is the simplest physical model: a short noise burst is fed into a delay line with a low-pass filter in the feedback loop — the result sounds like a plucked string.

## Why it matters
Physical models excel at expressive, articulation-rich instruments — bowed strings, plucked strings, blown reeds, struck membranes. They respond to MIDI velocity, mod wheel, aftertouch, and pitch-bend the way real instruments respond to the player's body. They also handle "impossible" instruments (a 20-foot string, a metal flute) that no sample library could capture. The downside: they can sound a bit synthetic at extremes, and they don't replicate the full grit of real recordings.

## How it sounds
Alive, breathy, scrape-y, plucky, articulated. A bowed model has audible bow noise; a plucked model has the initial pluck transient and the natural decay. Physical models tend to feel "human" in a way subtractive and wavetable patches don't — they breathe with the performer. They can also be made wonderfully unrealistic (bow a plate, blow a string) for sound design.

## How to do it in Live 12
- **Tension**: string physical model. Exciter (bow, hammer, plectrum) → string → body resonance → damper. Plucked guitars, bowed cellos, sitar, harp, koto.
- **Collision**: mallet + struck-object physical model. Mallet (felt, hard, glockenspiel) striking a resonator (beam, marimba, membrane, tube). Marimbas, kalimbas, gamelan, glass bowls.
- **Electric**: tine-based physical model for Rhodes, Wurlitzer, Clavinet — exciter (hammer/pick) → tine (resonator) → pickup.
- **Operator** can do basic Karplus-Strong-ish plucks via short modulator envelopes, but it's not a true physical model.

## Common producer recipes
- **Plucked koto / harp**: Tension. Exciter Plectrum, Stiffness 30, Position 0.2 (near the bridge), Damping low, Body Piano (small), short decay envelope on damping.
- **Bowed pad cello-section**: Tension. Exciter Bow, Pressure 0.5, Velocity 0.3, slow attack on bow pressure via envelope, Body cello, polyphony 4, slight detune. Slow vibrato LFO on pitch (5 Hz, depth 8 cents).
- **Marimba**: Collision. Mallet Felt, Hardness 0.4, Resonator Beam (wood), Decay 1.2 s, Body small. Velocity → mallet hardness for expression.
- **Detuned glass bowl pad**: Collision. Mallet Soft, Resonator Tube, very long decay, Inharmonicity 0.4, light reverb hall.

## Related concepts
[[tension]], [[collision]], [[electric]], [[subtractive-vs-fm-decision]]
