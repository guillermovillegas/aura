---
id: gqom
title: Gqom
tags: [genre, african, electronic, dance]
synonyms: [gqom, durban gqom, sgubhu, south african bass]
intent: shape-genre
related: [amapiano, baile-funk, techno]
spv: []
---

## What producers mean
South African club music from Durban, mid-2010s onward. Dark, percussive, broken-beat. NO melody in the traditional sense — gqom is rhythm and texture. Built on syncopated, off-grid kick patterns, dry handclaps, and short ominous synth stabs. Key artists: DJ Lag, Rudeboyz, Citizen Boy, Distruction Boyz, Babes Wodumo. The word "gqom" is the click-consonant onomatopoeia for the kick drum.

## Tempo & feel
- 125-130 BPM, sweet spot 128
- 4/4 but with broken, syncopated kick patterns — NOT 4-on-the-floor. Kicks often clustered in triplets or sextuplets within a beat.
- No swing — straight, mechanical
- Dark, hypnotic, dance-floor-functional

## Defining sonic elements
- Kick: dry, mid-forward, syncopated — often clustered 3-4 kicks within one beat, then space. The pattern repeats hypnotically.
- Handclaps: dry, on beats 2 and 4 or on the "and" of beats, sometimes layered with a vocal "huh!"
- Synth stab: short, percussive, ominous — usually a single-note sub or detuned saw stab playing the same 2-3 note pattern throughout
- No melody / chord progression: gqom is structurally monotonal — 1 or 2 notes for the entire track
- Vocal chants: spoken-word call-and-response, often unprocessed or pitched-down
- Atmosphere: dark pads (sparingly), risers, occasional FX hits

## How to evoke it with Live 12 stock devices
- Tempo: setTempo 128
- Kick: Drum Rack with dry mid-forward kick on C1. MIDI pattern syncopated: hits on 1, 1.25, 1.5 (triplet cluster), then 2.75, then 3, 3.25 (cluster), then 4. NOT 4-on-floor. Apply `punchy@drums`.
- Claps: Drum Rack clap on D#1, hits on 2 and 4. Dry — no reverb.
- Synth stab: Operator with a single saw operator, short envelope (decay 80ms, no sustain), playing 2 notes (e.g., F1 and G#1) on a syncopated 8th-note pattern. EQ Eight LP at 800 Hz, slight resonance. Saturator drive 8.
- Sub bass: optional Operator sine doubling the synth stab one octave down.
- Vocal chants: Simpler with spoken-word sample, pitched -3 semitones, dry, looped over the groove.
- Atmosphere: Hybrid Reverb hall 4s only on a single send for the synth stab — leave kicks and claps dry. Noise + Auto Filter envelope sweep at transitions.

## When to use
User says "gqom", "Durban", "DJ Lag", "South African bass", "dark percussive house", "broken kick".

## When NOT to use
If they say "amapiano" — melodic, jazzy, log-drum-driven (use amapiano.md). If "techno" — usually 4-on-floor (use techno.md).
