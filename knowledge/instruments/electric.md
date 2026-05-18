---
id: electric
title: Electric (Rhodes/Wurli model)
tags: [instrument, synth, electric-piano, physical-modeling, keys]
synonyms: [electric, electric piano, rhodes, wurlitzer, wurli, tine piano, ep, neo-soul keys, lo-fi keys]
intent: shape-instrument
related: [operator, tension, collision, warm-vintage, lo-fi-dusty]
spv: []
---

## What it is
Electric is Live's model of the classic tine-and-tonebar electric piano (Rhodes and Wurlitzer family). A struck Mallet excites a Fork (tine + tonebar) whose vibration is sensed by a Pickup. Each section has its own physical controls: hammer hardness, fork tuning, pickup symmetry, pickup distance. The result is a warm, harmonically complex EP timbre that responds to velocity exactly like the real instrument — soft notes are dark and mellow, hard hits bark.

## When to reach for it
- Warm chord beds in neo-soul, jazz-house, downtempo
- Lo-fi keys when paired with detuning, Vinyl Distortion, and a low LPF
- Suitcase Rhodes-style comping under a vocal
- Wurlitzer bark for funk and indie
- Pad-style EP held chords through Phaser/Chorus
- Layering under a synth lead to add harmonic texture and velocity response

## Key parameters that matter
- Mallet Stiffness — soft for Rhodes, hard for Wurli bark
- Mallet Noise — adds the "thud" of the hammer felt
- Fork Tine Volume vs Tone Volume — Tine = bell attack, Tone = body sustain; ratio is the core EP character
- Fork Decay — longer = sustain-pad EP, shorter = staccato comping
- Pickup Symmetry — slight asymmetry creates the classic Rhodes growl on hard hits
- Pickup Distance — close = warm and woody, far = bright with bell on top

## Signature sounds
Mk1 Rhodes warm chord bed, Mk2 Suitcase bark on hard velocities, Wurli reed buzz, mellow late-night EP comping, "Just the Two of Us" comp pattern.

## Live 12 stock recipes
- Neo-Soul Rhodes: Mallet Stiffness 0.4, Noise 0.1, Tine 0.6 Tone 0.8, Decay 0.6, Pickup Symmetry 0.55, Pickup Distance 0.4. Chorus-Ensemble depth 0.3 rate 0.4, Hybrid Reverb plate 1.4s 12% wet.
- Wurli Bark: Mallet Stiffness 0.75, Noise 0.2, Tine 0.7 Tone 0.5, Decay 0.45, Saturator type Analog Clip drive 5 dB, EQ Eight HPF 90 Hz.
- Lo-Fi Dusty Keys: Mallet Stiffness 0.35, Tine 0.4 Tone 0.9, Decay 0.5, Vinyl Distortion crackle 0.3, EQ Eight LPF 7 kHz, slight Frequency Shifter +3 cents detune (start at).

## Pitfalls
- Pickup Symmetry pushed to extremes creates a permanent buzz that masks the note — keep below 0.7
- Stacking heavy effects (Chorus + Phaser + Reverb) muddies the tine attack; pick one motion effect
- Electric is CPU-light per voice but the velocity curve is unforgiving — quantize and humanize MIDI velocities, don't paint them all at 100
- High registers (above C6) get thin fast — use Octave fold or layer with Operator bell for sparkle

## Related instruments
- Operator — for DX-style FM electric pianos when you want a glassier, less acoustic character
- Tension — for plucked/bowed string keys, a different physical family
- Collision — for tuned mallet textures that overlap stylistically with EP
