---
id: melody-writing
title: Melody writing
tags: [theory, melody, composition, hook]
synonyms: [melody, hook, topline, melodic contour, phrase, motif, earworm]
intent: music-theory
related: [chord-progressions-by-genre, intervals, voicings-and-inversions]
spv: []
---

## What producers mean
A melody is a single line of pitches and rhythms that the listener remembers. "Topline" specifically means the vocal melody. When a producer says "the hook isn't sticky" or "the melody is too busy" they're describing problems with **contour**, **phrase length**, and **repetition** — the three things that decide whether a melody catches. Theory alone doesn't write a hook; structural principles do.

## In practice

**Contour** — the shape of the melodic line over time. Three basic shapes:
- **Arch** (rises then falls) — natural, vocal-friendly. Most singable melodies are arches over 4 or 8 bars.
- **Descending** — resolving, conclusive. Often used in final phrases of choruses.
- **Static / oscillating** — built on small intervals around a center pitch. Trap and lo-fi hooks often live here; rhythmic interest carries them.

Big leaps are memorable but expensive — one octave jump in a chorus is striking; six octave jumps is exhausting. Most pop melody is stepwise (seconds) with one or two intentional leaps per phrase.

**Phrase length** — pop melodies breathe in 2- or 4-bar phrases. Short phrases let the listener internalize the shape; long unbroken phrases bury the hook. The standard structure is **call and response**: bars 1-2 ask a question, bars 3-4 answer it. The answer usually shares contour with the question but ends on a more stable scale degree.

**Repetition and variation** — the hook of a pop song typically repeats a 2-bar motif with small variations. "Shake It Off" repeats "shake it off" four times; the pitch and rhythm are nearly identical each time. Don't be afraid to repeat — listeners don't remember melodies they hear once.

A working ratio: **70% repetition, 30% variation** for hooks. Variation usually means changing the last note, the rhythm of the final word, or the interval on the last beat.

**Scale degree gravity** — not all notes are equal. The 1, 3, 5 (tonic chord tones) feel stable; the 2, 4, 6, 7 want to resolve. Landing the end of a phrase on a stable degree feels finished; landing on an unstable degree (especially the 7) feels suspended and demands continuation. Use this intentionally — verse endings can sit on the 7 to pull into the chorus; chorus endings should rest on the 1 or 5.

**Tessitura** — the comfortable range. For untrained vocalists, an octave-plus-a-third is the practical ceiling. Pop hooks often live in 6 to 8 semitones total. Going outside that range demands a strong singer and a clear arrangement decision (the "money note" in the bridge).

**Rhythmic density** — busy melodies kill memorability. The most memorable hooks have **rests**. "Billie Jean" verses are dense; the chorus opens up. Producers writing instrumental hooks (lead synth lines) should think the same way — leave gaps for the drums and bass to breathe.

**Anti-patterns**:
- Every phrase starts on beat 1. Pick-up notes (anacruses) make hooks feel forward-leaning.
- Melody and bass move in parallel motion the whole song. Contrary motion adds depth.
- Every note is on the grid. Microtiming the melody slightly behind the beat creates groove.

## Aura tools
`composeWithContext(trackIndex, 'lead', bars=4)` reads the chords already on adjacent tracks and writes a chord-aware melodic line — chord tones on strong beats, stepwise motion between, calling and responding with the bass. Raise or lower `complexity` (0–1) to trade busy runs for breathing room. For a fully negotiated multi-track pass that includes a lead, use `composeFullArrangement(tracks)` with a `'lead'` role. When you need exact, hand-placed notes instead, write them directly with `writeMidiNotes(trackIndex, notes)`.

## When to use
Spend explicit time on melody when writing vocal-led songs, when an instrumental's lead line feels generic, or when the producer says "I can't remember how my own song goes." If the hook doesn't survive being hummed acapella by a stranger, it's not a hook yet.

## When NOT to use
Don't melody-engineer drone-based ambient, beat-driven dance music with no topline, or sound-design-led tracks where texture is the point. Some genres explicitly avoid singable melody — respect the brief.
