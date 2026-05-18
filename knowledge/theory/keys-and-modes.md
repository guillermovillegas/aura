---
id: keys-and-modes
title: Keys and modes
tags: [theory, key, mode, scale]
synonyms: [scale, key signature, dorian, mixolydian, phrygian, lydian, aeolian, locrian, ionian, church modes, minor key, major key]
intent: music-theory
related: [chord-functions, intervals, circle-of-fifths, borrowed-chords-and-modal-interchange]
spv: []
---

## What producers mean
When a producer says "what key is this in" or "switch this to Dorian" they are naming the set of seven notes the song draws from and which note feels like home. A **key** is a tonic plus a scale; a **mode** is one of seven rotations of the major scale, each starting on a different degree and producing a distinct emotional color. Pop and EDM live almost entirely in Ionian (major) and Aeolian (natural minor). Modal flavor — Dorian, Mixolydian, Phrygian — is what gives a track its non-default character without leaving diatonic territory.

## In practice
The seven church modes, starting from C as a reference, plus the producer-facing flavor:

- **Ionian (major)** — C D E F G A B. Bright, resolved, default pop. Hooks: every Disney chorus.
- **Dorian** — C D Eb F G A Bb. Minor with a raised 6th. The "cool minor" — Santana, Daft Punk "Get Lucky" verse feel, lo-fi hip-hop. The natural 6 makes the IV chord major (Fmaj instead of Fmin), which is why Dorian sounds hopeful inside a minor world.
- **Phrygian** — C Db Eb F G Ab Bb. Minor with a lowered 2nd. Spanish, metal, dark trap. The b2 above the tonic is the signature dissonance.
- **Lydian** — C D E F# G A B. Major with a raised 4th. Dreamy, cinematic, Joe Satriani, Flying Lotus. The #4 sounds like floating.
- **Mixolydian** — C D E F G A Bb. Major with a lowered 7th. Rock, funk, country, EDM drops. The bVII chord (Bb in C Mixolydian) is the whole vibe.
- **Aeolian (natural minor)** — C D Eb F G Ab Bb. Default minor. Sad, serious, most modern pop in minor.
- **Locrian** — C Db Eb F Gb Ab Bb. Diminished tonic. Functionally unusable as a tonal center — borrow textures, not songs.

For a song in **A minor**, all of the above modes built on A use the same letter names but shifted accidentals. "Dorian in A" = A B C D E F# G. The relative major of A Aeolian is C major (same notes, different tonic).

## How Live 12 handles this
Live 12 introduced **scale awareness** project-wide. Set Scale on the Control Bar (Tonic + Scale name) and:

- The Piano Roll highlights in-scale notes; out-of-scale notes are dimmed.
- Note tools (Strum, Arpeggio, Stacks) respect scale.
- MIDI clips can be "Fold to Scale" so only scale degrees show on the keyboard.
- The agent's `setKey(tonic, mode)` writes to this project-wide scale, so generated patterns stay diatonic by default.

Live 12 ships with major, minor, Dorian, Phrygian, Lydian, Mixolydian, Locrian, harmonic minor, melodic minor, plus pentatonic and blues variants. Custom scales are supported.

## When to use
Reach for modal thinking when default minor or major sounds too generic for the vibe — Dorian for groove-driven minor, Mixolydian for major that needs grit, Lydian for "open sky" pads. Set the project scale before generating patterns so the agent's tools stay in-key.

## When NOT to use
Don't lecture producers about modes when they just want a chord progression that works. For most pop and EDM, plain minor or major is the right answer; modal labels are descriptive after the fact, not a starting constraint. Also avoid Locrian as a tonal center — it has no stable I chord and frustrates listeners.
