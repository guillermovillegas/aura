---
id: note-length-articulation
title: Note length and articulation
tags: [midi, groove, articulation, feel]
synonyms: [staccato, legato, portamento, glide, slide, note length, articulation, mono mode, tied notes, sustained notes]
intent: midi-feel
related: [humanization, chord-voicing-and-inversions, swing-microtiming]
spv: []
---

## What producers mean
Articulation is how a note is played — short and detached (staccato), long and connected (legato), bent into the next note (portamento/glide), accented (a louder, harder hit). In MIDI, articulation lives in two places: **note length** (how long the note-on lasts before note-off) and **glide / mono settings** on the instrument. A bassline written with 1/16-note notes sounds different from the same notes written as 1/2 notes; a glide bass requires both legato MIDI (overlapping notes) and the synth's mono+portamento mode engaged. Getting articulation wrong is the #1 reason a "good" MIDI line sounds wrong on a particular sound.

## How to do it in Live 12 stock
- **Note length basics** (Arrangement / Session clip editor):
  - Select all notes, **MIDI Transform → Length** with a percentage (50% = staccato, 100% = grid, 200% = doubled) or absolute value.
  - Manual: drag the right edge of a note to extend. Shift+drag for fine.
  - **Quantize length** under Quantize dialog snaps note ends to grid.
- **Staccato** — for plucks, stabs, percussive synth lines:
  - Note length 30–50% of beat. E.g., on 1/8-note grid, notes are ~1/16 long.
  - On the synth amp envelope, short **Decay** (50–100 ms) + short **Release** (50–100 ms) reinforces the short feel even if note length is longer.
- **Legato** — for sustained melodies, leads, pads:
  - Note length 100%+, with notes overlapping by 1–10 ticks at boundaries. On most synths, overlapping notes in mono/legato mode trigger glide instead of re-attack.
  - Use **MIDI Transform → Legato** to automatically extend each note's length to the next note's start.
- **Portamento / glide** (bass slides, lead bends):
  - On the synth (Wavetable, Operator, Analog), switch **Voice Mode** to **Mono**. Set **Glide** time to 60–250 ms.
  - **Legato Glide**: glide only happens when notes overlap (legato). Non-overlapping notes re-trigger without glide. This is the "303 acid" behavior — overlap two notes for slide, separate them for distinct hits.
  - **Always Glide**: every new note glides from the previous. Use for sustained slide-lead leads where every transition is bent.
  - Write the MIDI so slide notes overlap the previous by 1 tick (use **writeMidiNotes** with explicit overlap), and non-slide notes have a gap.
- **Mono + last-note priority**: classic mono synth behavior — only one note plays at a time, releasing the previous when a new one starts. Wavetable / Analog / Operator all support this via **Voice Mode → Mono**.
- **Articulation per synth**:
  - **Wavetable** — Voice section: Mono toggle, Glide time, Legato toggle.
  - **Operator** — Tone section: Voice (Poly / Mono / Legato), Glide time.
  - **Analog** — Polyphony: Voices count + Glide. Set Voices = 1 for mono.
- **Tied notes** for held chords: in **Arpeggiator** MIDI effect, set **Hold** mode + a long release. For piano chords meant to ring out, use **Sustain Pedal** events (CC 64) drawn into the clip's automation lane.
- Common mistake: writing a glide bassline without enabling mono+legato on the synth — notes re-trigger without bending. Always check the synth's voice mode after writing the MIDI.

## When to use
Whenever the feel matters more than the notes — basslines, leads, plucks, sustained pads. Articulation is the difference between a sample-library demo and a finished part.

## When NOT to use
Skip on drum MIDI (drum samples ignore note length beyond a minimum trigger) and on percussive one-shots fired from Drum Racks (the sample plays to its natural length regardless of note-off).
