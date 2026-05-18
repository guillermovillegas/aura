---
id: chord-voicing-and-inversions
title: Chord voicing and inversions
tags: [midi, groove, voicing, harmony, chords]
synonyms: [inversions, open voicing, closed voicing, root position, first inversion, drop 2 voicing, spread chord, piano voicing, pad voicing]
intent: midi-feel
related: [note-length-articulation, velocity-layering]
spv: []
---

## What producers mean
A chord's notes are the same regardless of order, but how those notes are stacked vertically — the voicing — determines the chord's character. **Closed voicings** pack the notes within an octave (tight, dense, "piano right hand"). **Open voicings** spread notes across two or more octaves (airy, cinematic, "pad-like"). **Inversions** describe which chord tone sits in the bass — **root position** (root on bottom), **first inversion** (third on bottom), **second inversion** (fifth on bottom). Choosing the right voicing for the instrument is what makes the same chord progression sound amateur on one synth and pro on another.

## How to do it in Live 12 stock
- Write the chord with **writeMidiNotes**, then experiment with voicing transformations:
  - **MIDI Transform → Pitch (Live 12)**: can move selected notes by octave or scale step.
  - Manually grab the bottom note, Shift+Up arrow to move it up an octave → first or second inversion depending on the chord.
- **Closed voicing** (within one octave) — best for:
  - Piano right hand, Rhodes, Wurlitzer.
  - Tight 7ths and 9ths sit naturally — e.g., Cmaj7 as C-E-G-B all in one octave.
  - Funk and gospel keyboards: stack 4ths and 5ths densely for "fat chord stabs".
- **Open voicing** (spread across 1.5+ octaves) — best for:
  - Synth pads (Wavetable, Operator) — avoid mid-mud, give the pad room to breathe.
  - Cinematic strings — top note above the staff, bass note an octave or two below the chord body.
  - Pop ballad piano left+right hand split: root + fifth in the left hand, third + seventh + ninth in the right.
- **Drop 2 voicing** (jazz/film convention): take a closed 4-note voicing, drop the second-from-top note down an octave. E.g., Cmaj7 closed = C-E-G-B; drop 2 = C-G-B-E (with E now on top, G moved up, original G now on bottom). Lush, balanced, a default for big-band horns and jazz piano.
- **Inversion choice by bass relationship**:
  - If a separate bass track plays the root, write chords in any inversion — the bass establishes the root context. Often the smoothest chord-to-chord voice leading uses inversions to keep top notes close.
  - If the chord track is also the bass (no separate bass), use root position to anchor the chord.
- **Voicing per instrument** (cheat sheet):
  - **Piano**: closed for stabs, open for ballad. Don't double notes within one hand unless it's the top.
  - **Synth pad**: 3–5 notes spread 1.5–2 octaves. Avoid intervals smaller than a 3rd in the bottom octave — they get muddy under any low-pass filter.
  - **Strings**: divisi-style — bass note alone, then a triad two octaves above. Reverse pyramid.
  - **Synth lead unison stack** (if used as chord): max two notes; more than that turns mud.
- **Voice leading**: when moving between chords, prefer small motion in each voice. From Cmaj to Fmaj — instead of C-E-G to F-A-C (every note moves), use C-E-G to C-F-A (one shared C, two move by step). Smaller motion = smoother changes.
- **Scale Mode** in Live's clip editor (the Scale toggle in the clip view) constrains notes to a chosen scale — useful while experimenting with voicings to avoid accidental wrong notes.

## When to use
Every chord-based part. Voicing decisions are most consequential on pads, piano, and rhythm guitar layers where the chord *is* the sound.

## When NOT to use
N/A — voicing always matters when chords exist. Skip voicing concerns on monophonic parts (basslines, single-note leads) where there's only one note at a time.
