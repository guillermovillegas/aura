---
id: collision
title: Collision (physically-modeled mallet/bell)
tags: [instrument, synth, physical-modeling, mallet, percussion]
synonyms: [collision, mallet synth, marimba, vibraphone, bell, glockenspiel, kalimba, idiophone, tuned percussion]
intent: shape-instrument
related: [tension, operator, electric, drum-synths, ethereal-shimmery]
spv: []
---

## What it is
Collision is Live's physically-modeled tuned-percussion instrument. It uses a Mallet excitator (or Noise) hitting one or two Resonators tuned as bars, tubes, membranes, plates or strings. Two-resonator parallel routing plus tunable inharmonicity makes it the go-to for any struck-metal or struck-wood timbre. Unlike Tension (which excels at sustained string tones), Collision is at its best on short percussive hits with a clean attack and a controlled ring.

## When to reach for it
- Bells, glockenspiel, music-box, celesta, tubular bell parts
- Vibraphone, marimba, xylophone, balafon
- Mallet percussion for cinematic and ambient music
- Glassy plucks that need a true idiophone character (not a synthesised approximation)
- Kalimba/mbira textures for lo-fi and folk-electronica
- Hybrid percussive sound design — adding pitch to industrial hits

## Key parameters that matter
- Mallet Stiffness — soft = warm marimba, hard = bright bell
- Noise amount in the Mallet — adds "wood" or "scrape" to the attack
- Resonator Type (Beam/Marimba/Bar/Membrane/Plate/Pipe/String/Tube) — sets the basic family
- Decay and Material — Material controls how harmonics behave; high values = bell-like, low = thuddy
- Inharmonicity and Ratio — bells need higher inharmonicity, marimba needs lower
- Parallel/Serial routing of the two resonators (parallel = stacked tones, serial = filtered cascade)

## Signature sounds
Music-box top lines, hammered glass bells, marimba ostinatos, kalimba arpeggios, soft mallet pads with two stacked resonators detuned, dissonant prepared-percussion textures.

## Live 12 stock recipes
- Glassy Music Box: Mallet Stiffness 0.85, Noise 0.05, Res 1 = Bar Material 0.9 Decay 0.6 Inharmonicity 0.25, Res 2 = Tube tuned +12 semitones level -8 dB, parallel routing.
- Warm Marimba: Mallet Stiffness 0.3, Noise 0.15, Res 1 = Marimba Material 0.5 Decay 0.35 Inharmonicity 0.0, Res 2 off, light Saturator analog clip 2 dB, Hybrid Reverb plate 1.2s 15% wet.
- Kalimba Pluck: Mallet Stiffness 0.55, Noise 0.1, Res 1 = Beam Material 0.4 Decay 0.45, Res 2 = String detuned -7 semis level -12 dB, Delay 1/8 dotted feedback 25% mix 15%.

## Pitfalls
- Two resonators in parallel can phase-cancel; if a note disappears, detune Res 2 by a few cents
- Aggressive Inharmonicity above 0.6 quickly becomes clangy and atonal — fine for FX, wrong for melody
- Velocity sensitivity is steep; tighten the velocity curve or compress MIDI velocities to keep dynamics musical
- Long Decay values plus many voices = CPU-heavy; cap voices at 6-8

## Related instruments
- Tension — for sustained string textures; Collision for struck/decaying ones
- Operator — for FM bell timbres that need to be brighter and more digital
- Drum Synths and Drum Rack — when you want tuned percussion as part of a kit
