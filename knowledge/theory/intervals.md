---
id: intervals
title: Intervals
tags: [theory, interval, harmony]
synonyms: [interval, third, fifth, octave, tritone, consonance, dissonance, perfect fifth, major third, minor seventh]
intent: music-theory
related: [voicings-and-inversions, chord-functions, keys-and-modes]
spv: []
---

## What producers mean
An interval is the distance between two notes, measured in semitones (half steps) and labeled by quality (major, minor, perfect, augmented, diminished) plus number (2nd, 3rd, 4th, etc.). Producers care about intervals less as math and more as **sound** — a perfect fifth feels open and stable, a minor 2nd feels grinding, a tritone feels suspended and unresolved. Knowing intervals lets a producer harmonize a melody intentionally instead of guessing what stacks to add.

## In practice

The twelve intervals inside an octave, by sound:

- **Unison (0 semitones)** — same note. Doubling for thickness; phase issues if not aligned.
- **Minor 2nd (1)** — clashing, neighbor-tone. Dissonant. Used melodically (passing tones) more than harmonically.
- **Major 2nd (2)** — open dissonance, suspended feeling. Sus2 chords.
- **Minor 3rd (3)** — sad. Defines minor chords.
- **Major 3rd (4)** — happy, bright. Defines major chords.
- **Perfect 4th (5)** — open, suspended. Sus4 chords; medieval / "quartal" harmony in jazz.
- **Tritone (6)** — augmented 4th or diminished 5th. Maximum tension. The interval inside V7 chords that wants to resolve. Heavy in metal and trap.
- **Perfect 5th (7)** — open, powerful, stable. Power chords. Bass + root motion.
- **Minor 6th (8)** — melancholic, lush. "The Entertainer" leap.
- **Major 6th (9)** — sweet, nostalgic. Top of major 6 chords.
- **Minor 7th (10)** — bluesy, smooth. Top of dominant 7 chords.
- **Major 7th (11)** — jazzy, hovering. Top of maj7 chords; tense if doubled with the root.
- **Octave (12)** — same note, different register. Pure thickness, no harmonic info.

**Consonance vs dissonance** is not a binary. Roughly: octave, fifth, fourth are perfectly consonant; thirds and sixths are imperfectly consonant; seconds, sevenths, and the tritone are dissonant. But dissonance is what creates motion — V7's tritone is what makes the resolution feel like resolution. A track of pure consonance is a drone.

**Compound intervals** (beyond the octave): 9ths, 11ths, 13ths. These are the same pitch classes as 2nds, 4ths, 6ths but voiced higher, which softens the dissonance. A m9 chord stacks a minor 7th with a major 9th on top and sounds lush instead of clashing.

**Power chord** = root + perfect 5th (often + octave). Neither major nor minor because there's no 3rd — which is why power chords sit in distorted rock and metal without becoming muddy.

## Aura tools
The Chord MIDI Effect in Live stacks intervals above incoming notes — set Shift 1 to +7 (perfect 5th) for power chords, +4 + +7 for major triads, +3 + +7 for minor. Useful for one-finger chord performance. For intentional voicing the agent writes voice-led progressions via `writeChordProgression(trackIndex, progression, key?, bars, voicing?)`, or places exact intervals with `writeMidiNotes(trackIndex, notes)`, rather than relying on the Chord device.

## When to use
Think in intervals when harmonizing a melody (what fits above each melody note), when designing bass-and-lead interplay (fifths and tenths sit naturally; tritones clash), and when designing a pad voicing (avoid stacking minor 2nds in the low register — they smear).

## When NOT to use
Don't make a producer label every interval before they write a melody. Intervals are diagnostic, not generative — name them after the fact when something doesn't sound right and you need to debug why.
