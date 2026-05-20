---
id: phase-coherence
title: Phase coherence — layering, polarity, and fixes
tags: [engineering, phase, polarity, layering, mixing]
synonyms: [phase, polarity, phase-issues, phase-cancellation, layering-phase]
intent: shape-engineering
related: [mono-compatibility, mid-side-processing, kick-and-bass-phase, frequency-carving]
spv: []
---

## What phase coherence is
Two signals are phase-coherent at a frequency when their waveforms align. When they are partially out of phase, certain frequencies cancel partially; when fully inverted (180 degrees) at a frequency, they cancel completely. The audible result: holes in the spectrum, weak low end, a mix that loses energy when summed to mono.

## Where phase problems originate
- Layered kicks: two kick samples with different transient onsets create comb-filter notches in the low-mid region.
- Kick + bass overlap: their fundamentals coincide and the relative phase determines whether they sum (louder, fuller) or cancel (thin).
- Doubled vocals: one take recorded slightly off the mic axis can phase-cancel against the main take if not time-aligned.
- Stereo widening plugins: extreme widening puts the L and R signals out of phase at the widened frequencies; mono fold cancels them.
- Multi-mic drum recording: spaced mics on the same source.

## Polarity flip (the most common fix)
Polarity inversion swaps positive and negative on the waveform. In Live's Utility, the "Invert L" and "Invert R" toggles do this per channel. If a layered kick sounds thin in the sum but full in solo, try inverting one layer. The right answer is whichever sounds fuller — there is no "correct" polarity, only the one that matches the other layer.

## Time alignment vs polarity
A polarity flip is a 180-degree shift at every frequency. A time delay is a frequency-dependent phase shift. For broadband phase issues (whole snare drum), time-align the samples in the Arrangement view: zoom in, align the transient peaks within 1-2 samples. For narrowband phase issues (single frequency cancellation), an all-pass filter can rotate phase at a specific frequency without changing tone.

## Fixing kick + bass phase
1. Solo kick + sub bass. Listen to the sustained portion (after the transient).
2. If thin, flip polarity on the sub. A/B the two states; keep the fuller one.
3. If still thin, slide the sub by a few samples relative to the kick. The waveform editor in Arrangement view lets you nudge by sample-level resolution.
4. Sidechain the sub off the kick to avoid the overlap window entirely.

## Mid-side flips
Inverting the polarity of only one channel converts Mid energy into Side energy and vice versa. Useful for analyzing what is in your Side channel (M only is full mono; flip one, only Side material remains).

## Diagnostic tools in Live 12
- Spectrum analyzer with the L-R minus button: shows the Side spectrum. A spike there at a low frequency is a phase problem.
- Correlation meter (in the master, optional): values below 0 indicate out-of-phase content; sustained negative correlation is a red flag.
- Utility's invert toggles: cheapest fix in the toolbox.
