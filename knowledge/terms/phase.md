---
id: phase
title: Phase / polarity / comb filtering
tags: [term, mixing, vocabulary]
synonyms: [phase, polarity, flip, invert, phase-coherence, comb-filter, out-of-phase, in-phase, hollow, thin, cancellation, nulling]
intent: explain-term
related: [stereo-width, gain-staging]
spv: []
---

## What producers mean
"Phase" is the timing relationship between two signals carrying the same content (multi-mic drums, doubled bass, kick + sub, stereo guitar). When two correlated signals are misaligned, frequencies cancel — the sound goes thin, hollow, or loses low end. "Flip the phase" usually means polarity invert (180°). "Phase issues" = comb filtering, weak mono, missing thump. Polarity (a binary flip) and phase (continuous time/frequency offset) get used interchangeably even though they're different.

## Practical ranges
- Comb filtering becomes audible at sub-millisecond offsets between correlated sources
- Two mics 1 ms apart → first null around 500 Hz
- Mono-compatibility goal: correlation meter should stay positive (>0) on full mix
- Sub + kick alignment: shift by a few samples (0.1-2 ms) to find max low-end punch

## How it shows up in Live 12 stock devices
- Utility: Polarity invert (L/R independent), Channel Mode (L, R, Swap), Width, Mono switch, DC filter
- Spectrum: visual check for comb-filter notches
- EQ Eight: phase response on filters is minimum-phase by default; Oversampling reduces aliasing but not phase
- Sampler / Simpler: Sample offset / Start in samples for nudging alignment
- Mixer: no per-track phase invert button — use Utility for polarity flip

## Common usage patterns
- Kick + sub layered: drop a Utility on one, toggle Polarity invert — pick whichever sounds fatter
- Multi-mic snare (top/bottom): polarity invert the bottom mic almost always
- Doubled / stereo bass thinning in mono: check with Utility Mono switch, polarity flip one side
- Verb/delay killing the dry signal: bypass and listen for cancellation; nudge timing

## When the user says…
- "flip the phase" / "polarity" / "invert" → Utility polarity invert
- "sounds thin" / "hollow" / "no low end in mono" → suspect phase, check mono-compat
- "phase issues" / "comb filtering" → correlated signals misaligned, try polarity flip or sample nudge
- "check in mono" / "mono-compat" → Utility Mono switch on master
- "align the kick and bass" → nudge sample start or use phase-rotate tools (not stock; flip polarity is the quick fix)
