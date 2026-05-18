---
id: tension
title: Tension (physically-modeled string)
tags: [instrument, synth, physical-modeling, string]
synonyms: [tension, string synth, plucked string, bowed string, harp, koto, dulcimer, physical model]
intent: shape-instrument
related: [collision, electric, operator, drift, warm-vintage]
spv: []
---

## What it is
Tension is Live's physically-modeled string instrument. Instead of oscillators it has an Excitator (the energy source: bow, hammer, plectrum, finger, noise) feeding a Resonator (a modeled string with adjustable damping, decay, inharmonicity, pickup position). A Body, Filter, LFO and Vibrato section finish the signal chain. The Excitator/Resonator topology is what makes it sound acoustic — small parameter changes produce dramatic, organic timbre shifts that no subtractive or FM patch can imitate convincingly.

## When to reach for it
- Acoustic-leaning leads where the producer asks for "plucked", "bowed", or "string-like"
- Harp, koto, dulcimer, hammered-dulcimer, or zither textures
- Mallet-ish tones that need a long sustained string tail rather than a percussive decay (Collision is better for the pure mallet hit)
- Ambient drones using bowed Excitator with very high decay
- Hybrid lead patches layered under a digital synth to add organic body
- Cinematic plucks for trailers and intros where realism beats novelty

## Key parameters that matter
- Excitator Type (Bow/Hammer/Noise/Plectrum) — biggest single tonal choice
- Excitator Force and Velocity — controls how "hard" the string is struck/bowed
- String Decay — short for plucks (0.2-0.5), long for drones (>0.8)
- Damping — high damping kills harmonics, low damping rings out
- Inharmonicity — small amounts (5-15%) add koto/zither character; large amounts go metallic
- Pickup Position — where on the string the resonance is sensed; off-centre = richer
- Body Type (Piano/Guitar/Violin/None) and Size — second resonance stage, can be overdone

## Signature sounds
Glassy hammered dulcimer, soft pizzicato strings, bowed pad swells, harp arpeggios with realistic decay, prepared-piano leans, kalimba-string hybrids, e-bow drones.

## Live 12 stock recipes
- Soft Koto Pluck: Excitator = Plectrum, Force 0.6, Damping 0.35, Decay 0.5, Inharmonicity 8%, Pickup 0.25, Body = None, Filter LP 6.5 kHz res 0.2.
- Bowed Cinematic Pad: Excitator = Bow, Force 0.8, Velocity 0.7, Damping 0.15, Decay 0.95, Vibrato rate 4.5 Hz depth 8 cents, Body = Violin size medium, Hybrid Reverb hall 3.5s 25% wet (start at).
- Hammered Dulcimer: Excitator = Hammer, Stiffness 0.4, Damping 0.5, Decay 0.4, Inharmonicity 12%, Body = Piano small, LFO off, light Saturator soft drive 2 dB.

## Pitfalls
- Tension can self-oscillate or go silent if Damping/Decay/Excitator force are out of balance — start from a factory preset, don't init from scratch unless you know the topology
- Body section stacked with high Inharmonicity quickly becomes metallic clang; pick one resonance stage
- High polyphony is CPU heavy; keep voices at 4-6 for pads
- The instrument tunes slightly differently than oscillator synths — bass-range notes (below E2) often sound weak; transpose up an octave

## Related instruments
- Collision — sibling physical model focused on mallets and bells rather than strings
- Electric — when the "plucked" feel should be a Rhodes-style tine instead of a string
- Operator — the FM/digital answer to plucked timbres, glassier and less organic
