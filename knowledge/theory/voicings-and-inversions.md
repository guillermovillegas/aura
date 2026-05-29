---
id: voicings-and-inversions
title: Voicings and inversions
tags: [theory, voicing, inversion, harmony]
synonyms: [chord voicing, inversion, open voicing, close voicing, drop 2, doublings, voice leading, chord shape]
intent: music-theory
related: [intervals, chord-functions, chord-progressions-by-genre]
spv: []
---

## What producers mean
A **chord** is a set of pitch classes (C–E–G is a C major triad). A **voicing** is the specific way those pitches are arranged across octaves and instruments. Same chord, different voicing, completely different vibe. When a producer says "this pad sounds muddy" or "the chords are too thin", they're describing voicing problems, not chord choice problems. Voicing is where amateur productions reveal themselves.

## In practice

**Close voicing** — chord tones packed within one octave. Sounds dense, classical, choral. Good for tight harmony parts but can muddy in the low register.

**Open voicing** — chord tones spread across two or more octaves with gaps. Wider, more piano-like, airier. Pop and film score default.

**Drop-2 voicing** — take the second-highest note of a close voicing and drop it an octave. Standard jazz piano and big-band voicing. Sounds professional immediately.

**Inversions** — which chord tone is in the bass:
- **Root position** — root in bass (C–E–G with C on bottom). Stable, foundational.
- **1st inversion** — 3rd in bass (E–G–C). Smoother, melodic bass line.
- **2nd inversion** — 5th in bass (G–C–E). Suspended, transitional. Often used as a passing chord.

**The bass note is the chord** for the listener. C major with E in the bass is heard as "warmer" or "softer" C; with G in the bass it sounds suspended, wanting to resolve. Always voice the bass intentionally — don't leave it on the root by default if a moving bass line would carry the song.

**Doublings — where to put the third:**
- Doubling the **root** is safe and stable. Default.
- Doubling the **5th** opens things up, sounds powerful.
- Doubling the **3rd** brightens or darkens the chord depending on major/minor — be cautious in the low register; a doubled major 3rd low down sounds harsh, a doubled minor 3rd low sounds muddy.
- **Avoid doubling the 7th** in 7th chords unless you want extreme tension.

**The low register rule**: below middle C (MIDI 60), keep voicings sparse. Stack a root and a 5th, or just a root. Crowded low intervals smear because the ear can't separate them — harmonic series math, not opinion. Two notes a minor third apart sound clean above C4 and muddy below C3.

**Voice leading** — when moving between chords, keep common tones held and move other voices by the smallest interval possible. C → F: keep C, move E→F, move G→A. Sounds smooth. Big parallel leaps (everything jumps a fifth) sounds primitive or intentional (parallel fifths = a stylistic choice in EDM and modern pop).

**RnB / neo-soul voicings** typically use 9ths and 11ths replacing or coexisting with the root and 3rd. A Cmaj9 voiced E–G–B–D (no root) on a keyboard, with C in the bass elsewhere, is the smooth-pad sound.

## Aura tools
`writeChordProgression(trackIndex, progression, key?, bars, voicing?)` writes a named progression as MIDI with the requested voicing — `voicing='open'` applies a drop-2 spread for a lusher pad sound, `voicing='close'` (the default) packs tones within an octave. For pads, reach for `'open'`. For specific inversions, register placement, or basslines the named voicings don't cover, write the MIDI directly with `writeMidiNotes(trackIndex, notes)` — the Chord MIDI Effect can't choose inversions intelligently.

## When to use
Think about voicing whenever a pad sounds muddy, a piano sounds thin, or chord changes feel jumpy. Use inversions to write smooth descending or ascending bass lines under static chords (pedal-tone moves).

## When NOT to use
Don't over-voice simple loop-based electronic music — a two-finger triad on the right preset often beats a "correct" jazz voicing. Lo-fi and minimal house specifically benefit from sparse voicings; piling on extensions kills the genre's character.
