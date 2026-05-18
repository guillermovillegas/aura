---
id: amapiano
title: Amapiano
tags: [genre, house, african, electronic, dance]
synonyms: [amapiano, piano, sa house, south african house, log drum house]
intent: shape-genre
related: [deep-house, afrobeats, house]
spv: []
---

## What producers mean
South African house subgenre, mid-2010s onward. Deep-house DNA (jazzy chord beds, lush pads, walking basslines) fused with kwaito percussion and the defining "log drum" — a pitched, woody, percussive low-end instrument that plays melodic basslines. Slow, hypnotic, percussive, vocal-led. Key artists: Kabza De Small, DJ Maphorisa, Focalistic, Tyler ICU, Musa Keys, Uncle Waffles.

## Tempo & feel
- 110-115 BPM, sweet spot 113
- 4/4 but feels half-time due to the slow shaker grid and sparse kick
- Loose swing (54-58%) — feels human, not quantized
- Patient, hypnotic, long arrangements (5-7 minutes)

## Defining sonic elements
- Log drum: pitched percussive bass — synthesized via a short woody sine/triangle with fast pitch envelope, plays a melodic 2-4 note pattern in 8th-notes. THIS is the signature element.
- Kick: soft, deep, not on every beat — often beats 1 and 3 only, or syncopated
- Shakers: dense 8th and 16th-note shaker patterns with swing
- Chords: jazzy 7th/9th Rhodes or piano stabs, often pitched to minor 7ths
- Vocals: spoken-word ad-libs, gospel-influenced harmonies, isiZulu/Xhosa phrasing
- Pads: warm, evolving, sub-driven

## How to evoke it with Live 12 stock devices
- Tempo: setTempo 113
- Log drum: Operator with a single sine operator, pitch envelope fast-decay (50ms) from +12 semitones down to 0, short note length. Or Wavetable with a wooden plucked patch. Apply `punchy@drums` but on bass channel. EQ Eight low-pass at 400 Hz, slight resonance.
- Kick: Drum Rack, deep round kick on C1, MIDI pattern on beats 1 and 3 (or 1, 2.75, 3 syncopated). Saturator warm, 2 dB.
- Shakers: Drum Rack with shaker on F#1, 16th-note pattern with applyGroove "MPC 16 Swing 56" amount 60.
- Chords: Wavetable or Electric (Rhodes) preset, 7th/9th voicings, stabs on off-beat 8ths. Hybrid Reverb hall, 2.4s, 30% wet.
- Bass walk: log drum doubles as bass — no separate sub usually.

## When to use
User says "amapiano", "log drum", "piano", "Kabza", "South African house", "slow groovy house".

## When NOT to use
If "afrobeats" — that's afrobeats.md (faster, dembow-adjacent, no log drum). If they want a typical 124 BPM deep house — use deep-house.md.
