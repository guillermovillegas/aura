---
id: afrobeats
title: Afrobeats
tags: [genre, african, pop, electronic, dance]
synonyms: [afrobeats, afropop, afrobeat (modern), nigerian pop, naija]
intent: shape-genre
related: [amapiano, reggaeton, baile-funk]
spv: []
---

## What producers mean
Modern West African (primarily Nigerian/Ghanaian) pop, distinct from Fela Kuti's "Afrobeat" (singular, 1970s). Syncopated percussion, melodic vocals, log-drum-adjacent low end, dembow-shaped rhythmic feel. Smooth, danceable, melodic. Key artists: Wizkid, Burna Boy, Rema, Tems, Davido, Tiwa Savage. Producers: Sarz, P2J, London.

## Tempo & feel
- 105-115 BPM, sweet spot 108-110
- 4/4 with heavy syncopation — kick rarely on every beat, often dembow-like (1, 1.75, 2.5, 3, 3.75)
- Loose, never machine-quantized; congas and shakers shuffle around the grid
- Warm, melodic, vocal-forward

## Defining sonic elements
- Kick: dembow-adjacent pattern — 1, 2-and, 3, 4-and-or syncopated variants
- Percussion: live-feel congas, shekere, talking drum, claves
- Bass: melodic, often log-drum-style (pitched percussive bass), follows the chord progression
- Chords: warm Rhodes/guitar/marimba arpeggios, often pentatonic
- Vocals: melodic, ad-lib-heavy, pidgin English / Yoruba phrasing
- Open hats: prominent on the off-beat 8th, loose feel

## How to evoke it with Live 12 stock devices
- Tempo: setTempo 108
- Kick: Drum Rack with rounded kick on C1, dembow-shaped pattern (write MIDI: beats 1, 1.75, 2.5, 3, 3.75). Apply `punchy@drums`.
- Percussion: Drum Rack with conga, shekere, clave samples on D#1, F1, G1. Apply 60% swing via applyGroove "MPC 16 Swing 58".
- Bass: Operator sine + sub triangle, short percussive envelope (50ms decay). Melodic 8th-note line, follows chords. Apply `rolling@bass`.
- Chords: Wavetable warm Rhodes/marimba preset, arpeggiated 16ths with Auto Filter LP slow envelope. Hybrid Reverb hall, 2.0s, 25% wet.
- Hats: closed hat on F#1 16ths, open hat A#1 on off-beat 8ths, slightly behind the grid.

## When to use
User says "afrobeats", "Wizkid", "Burna Boy", "afropop", "naija", "Rema", "African pop".

## When NOT to use
If they say "Fela" or "1970s Afrobeat" — that's a separate, jazzier genre. If "amapiano" — slower, log-drum-driven (use amapiano.md).
