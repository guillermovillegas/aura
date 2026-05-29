---
id: borrowed-chords-and-modal-interchange
title: Borrowed chords and modal interchange
tags: [theory, harmony, modal-interchange]
synonyms: [borrowed chord, modal interchange, parallel minor, parallel major, mode mixture, chromatic chord]
intent: music-theory
related: [keys-and-modes, chord-functions, chord-progressions-by-genre]
spv: []
---

## What producers mean
Modal interchange is borrowing a chord from the **parallel mode** — the mode with the same tonic but different scale. In C major you can borrow from C minor (parallel minor), C Dorian, C Mixolydian, etc. Borrowed chords add color without modulating, because the tonic stays the same. When a producer says "that chord has a nice unexpected darkness" or "where did that chord come from", they're often hearing a borrowed chord.

## In practice

In **C major** (Ionian) the diatonic chords are: Cmaj, Dmin, Emin, Fmaj, Gmaj, Amin, Bdim.

Borrowing from **C minor (Aeolian)** gives access to: Cmin, Ddim, Ebmaj, Fmin, Gmin, Abmaj, Bbmaj. The most-used borrowings in pop and rock:

- **iv (Fmin in C major)** — the classic "sad pre-chorus" chord. The Beatles "In My Life", countless modern pop bridges. Slipping from F → Fm before returning to C is one of the most-used emotional moves in songwriting.
- **bVI (Abmaj in C major)** — heroic, cinematic. Common in film scoring and stadium rock.
- **bVII (Bbmaj in C major)** — borrowed from Mixolydian (technically). The "rock cadence" — Bb → C resolution feels strong without being a true V→I.
- **bIII (Ebmaj in C major)** — surprising, dark-bright. Used in Beatles, Radiohead, and a lot of modern indie.

A famous progression: **C – G – Ab – Bb – C** = I – V – bVI – bVII – I, all borrowed flat chords on the way home. Heroic, epic, used in countless trailer cues.

From the major direction, a song in **C minor** can borrow from C major:
- **IV (Fmaj)** — "Dorian-flavored" minor. Replaces Fmin with Fmaj for a more hopeful pre-chorus.
- **V (Gmaj instead of Gmin)** — the harmonic-minor V. Necessary for a "real" cadence in minor with the leading tone.

**The Picardy third** — ending a minor-key song on the parallel major chord (Am Am Am... C major final chord). Classical convention, surprisingly common in modern indie and metal.

**Secondary dominants** (covered in chord-functions) and borrowed chords are the two most common ways to add chromaticism without leaving the key. They are interchangeable in some cases — V/IV (C7 in C major) sounds similar to bVII (Bbmaj) approaching IV.

**How to identify them by ear:** play the progression. If a chord sounds "outside" but the song doesn't feel like it changed key, it's almost certainly a borrowed chord or a secondary dominant. If the tonic shifts, it's a key change.

## Aura tools
`writeChordProgression(trackIndex, progression, key?, bars, voicing?)` writes one of the named, voice-led progressions (`pop-axis`, `pop-minor`, `50s`, `edm-minor`, `trap`, `lofi`, `neosoul`, `jazz-251`, `minor-251`, `rock-mixo`, `andalusian`, `canon`) — these stay diatonic to the chosen `key`. To get a *specific* borrowed chord that no named progression covers, write the exact MIDI directly with `writeMidiNotes(trackIndex, notes)` (e.g. an Fmin triad over a C-major loop). Live's project scale will dim the out-of-scale notes in the Piano Roll — that visual dimming is the producer-facing tell that the chord is borrowed.

## When to use
Reach for borrowed chords when a diatonic progression sounds too predictable, when the pre-chorus needs an emotional turn, or when the bridge needs to feel different from the verses without modulating. The iv chord in major is the single highest-leverage borrowing in pop writing.

## When NOT to use
Don't borrow constantly — the power of a borrowed chord is that the listener notices it. If half the progression is borrowed, nothing pops out. Save modal interchange for emotional pivots, not as a default texture.
