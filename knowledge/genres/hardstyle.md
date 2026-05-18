---
id: hardstyle
title: Hardstyle
tags: [genre, hard dance, electronic, dance, hardcore]
synonyms: [hardstyle, rawstyle, euphoric hardstyle, hard dance]
intent: shape-genre
related: [techno, dubstep]
spv: []
---

## What producers mean
Dutch hard-dance genre — aggressive, anthemic, festival-oriented. Defined by the "reverse bass" kick: a distorted kick layered with a pitched-down sub-bass tail that decays into the next downbeat, creating a "kick-BWAAA-kick-BWAAA" pulse. Screech leads, euphoric chord progressions (euphoric hardstyle) or aggressive screech vocals (rawstyle). Key labels: Q-Dance, Scantraxx. Artists: Headhunterz, Wildstylez, Brennan Heart, Sub Zero Project, Phuture Noize.

## Tempo & feel
- 150 BPM, locked
- 4/4 with the reverse-bass pattern: distorted kick on every beat, sub-bass tail between beats
- Straight, aggressive, anthemic
- Builds peak in long breakdowns with euphoric melodies, then drops back to the kick-bass pulse

## Defining sonic elements
- Reverse bass kick: distorted kick (heavily saturated, mid-pushed) on every quarter, pitched-down sub bass tail filling the off-beats. This IS the genre.
- Screech leads: detuned saw leads with heavy distortion and a resonant filter sweep — anthemic in euphoric, more aggressive in rawstyle
- Euphoric melody: major-key arpeggios, supersaw stabs, piano lines in breakdowns
- Vocal stabs: rawstyle uses pitched-down "demonic" vocals; euphoric uses ethereal female vocals
- Build/drop structure: long buildup (16-32 bars) into the kick-bass drop
- Snare: snappy snare on beats 2 and 4 during drops

## How to evoke it with Live 12 stock devices
- Tempo: setTempo 150
- Kick: Drum Rack with a kick sample on C1, MIDI on every beat. Apply Saturator drive 18 + EQ Eight cut everything below 80 Hz (the sub bass takes that range). Apply `punchy@drums`.
- Reverse sub bass: Operator pure sine on bass track, MIDI between kicks (beats 1.5, 2.5, 3.5, 4.5) — short notes (1/8) pitched down 1-2 semitones from kick root. Sidechain Compressor keyed from kick, 10 dB GR aggressive — bass DUCKS hard during the kick and swells between.
- Screech lead: Wavetable with saw wavetable, Unison 5 voices, detune 30 cents. Auto Filter resonant LP with envelope (fast attack, slow decay). Saturator drive 20. Hybrid Reverb plate 1.8s 25% wet.
- Euphoric chords: Wavetable supersaw stabs in major key, off-beat 8ths during breakdowns. Chorus + Hybrid Reverb hall 3s 35% wet.
- Snare: Drum Rack big snare on D1, beats 2 and 4 during drops.
- Mix: Glue Compressor on master 4 dB GR, Limiter ceiling -0.3 dB. Loud is the point.

## When to use
User says "hardstyle", "rawstyle", "euphoric hardstyle", "reverse bass", "Q-Dance", "Defqon", "Headhunterz".

## When NOT to use
If they say "techno" — even hard techno isn't reverse-bass-driven (use techno.md). If "dubstep" — half-time, not hardstyle's straight quarter-kick.
