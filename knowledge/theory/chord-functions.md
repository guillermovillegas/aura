---
id: chord-functions
title: Chord functions
tags: [theory, harmony, chord-function]
synonyms: [tonic, subdominant, dominant, predominant, ii-V-I, two-five-one, functional harmony, cadence, resolution]
intent: music-theory
related: [chord-progressions-by-genre, keys-and-modes, voicings-and-inversions, circle-of-fifths]
spv: []
---

## What producers mean
Functional harmony is the idea that every chord in a key has a **role**: it's either home (tonic), pulling away from home (subdominant/predominant), or wanting to resolve back home (dominant). When a producer asks "why does this progression feel unresolved" or "what chord should come next" they are asking about chord function, even if they don't use the term. Function explains why the same four chords sound finished in one order and stuck in another.

## In practice
In a major key the seven diatonic triads split into three functional groups:

- **Tonic (T)** — I, iii, vi. Stable, home. The vi is the "deceptive" tonic (relative minor).
- **Subdominant / predominant (S)** — ii, IV. Movement away from home. Builds tension softly.
- **Dominant (D)** — V, vii°. Wants to resolve to I. The tritone in V7 (between the 3rd and b7) is what creates the pull.

The default motion is **T → S → D → T**. Examples:

- **I–IV–V–I** (C–F–G–C) — the simplest functional loop. Country, gospel, doo-wop.
- **I–vi–IV–V** (C–Am–F–G) — 50s progression, doo-wop, "Stand By Me."
- **ii–V–I** (Dm–G–C) — the jazz cadence. The ii adds a smoother predominant than IV because the root motion is by fifths (D→G→C).
- **I–V–vi–IV** (C–G–Am–F) — the "axis of awesome" pop progression. Functionally T–D–T–S, then loops, which is why it feels endless rather than resolved.

In minor keys the same roles exist but with characteristic substitutions:

- **Tonic (T)** — i, III, VI.
- **Subdominant (S)** — iv, ii° (or ii in Dorian-flavored writing).
- **Dominant (D)** — v (natural) or V (harmonic minor, with raised 7th). The raised 7th gives the dominant its pull but isn't required — many modern minor-key songs use natural v and stay modal.

**Secondary dominants** are the most common functional expansion: a V chord borrowed from the key of the chord that follows. "V of V" in C major is D7, which resolves to G. This adds chromatic interest without changing key.

## Aura tools
`writeChordProgression(trackIndex, progression, key?, bars, voicing?)` writes voice-led diatonic progressions in the chosen key — e.g. `progression='pop-minor'` for i–VI–III–VII, `'pop-axis'` for I–V–vi–IV. For explicit functional motion use the jazz slugs: `'jazz-251'` or `'minor-251'` give a ii–V–I, `'neosoul'` adds extensions. For secondary dominants or any functional move the named progressions don't cover, write the chord MIDI directly with `writeMidiNotes(trackIndex, notes)`. The Chord MIDI Effect can also harmonize a melody, but it doesn't think functionally — it stacks intervals.

## When to use
Use functional analysis when a progression feels stuck or directionless — identify which chord is supposed to be tonic and whether the dominant ever actually resolves. Useful when teaching beginners why I–IV–V works and when adding secondary dominants for harmonic color in pop, jazz, RnB, or cinematic writing.

## When NOT to use
Functional harmony is a Western tonal model. Modal music (Dorian groove tracks, drone-based ambient, much of hip-hop) doesn't have a dominant that resolves — the loop IS the harmony. Don't force ii–V–I thinking onto a two-chord vamp; the producer's not writing jazz.
