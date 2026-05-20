---
id: mono-compatibility
title: Mono compatibility — sub-bass, phase, and club systems
tags: [engineering, mono, phase, stereo, low-end]
synonyms: [mono-check, mono-fold, sub-mono, mono-bass, phase-collapse]
intent: shape-engineering
related: [mid-side-processing, phase-coherence, sub-bass-presence, mono-focused]
spv: []
---

## Why mono still matters
Three groups of listeners hear your track in mono: club PA systems summing to mono below 100 Hz, phone speakers (a single transducer or two transducers an inch apart), and Bluetooth speakers. If a wide stereo element disappears in mono, those listeners hear a hole.

## The sub-bass mono rule
Below ~120 Hz, the human ear cannot localize phase, only level. Wide low frequencies waste headroom and risk phase cancellation on summed systems. Force everything below 120 Hz to mono.

- Utility on the sub track: Width 0%.
- Utility on the master bus: Bass Mono switch on, frequency 120-150 Hz.
- Master EQ Eight in M/S mode: low-cut Side band at 150 Hz.

## How phase cancellation creates holes
If a stereo synth has L and R signals 180 degrees out of phase at some frequency, the mono sum is silence at that frequency. The track sounds wide and rich in stereo, hollow in mono. The cause is usually:
- A wide stereo delay or chorus with feedback flipping phase.
- A doubled vocal where one take is polarity-inverted.
- A reverb tail with strong out-of-phase early reflections.

## Checking mono compatibility
- Utility on master, Width 0%: instant mono fold. A/B against bypass. Anything that vanishes is a phase problem.
- Correlation meter in Live: if it dips below 0 for sustained periods, you have phase trouble. Above 0.5 is comfortable, between 0 and 0.5 is acceptable for stereo elements.
- Listen on a single small speaker if you have one. Phone or laptop is fine.

## Club-system collapse
Most club rigs sum stereo below 100 Hz to drive subwoofers in mono. If your sub-bass is wide because you slapped a stereo delay on it, the club rig collapses it and you lose half the energy. Always sub-mono before mastering, never assume "the mastering engineer will fix it."

## Practical mono fixes
- Re-pan one channel to center, regenerate the stereo with a mono-compatible widener (Haas under 20 ms, mid-side EQ on Sides).
- Replace stereo chorus with a Doubler that preserves Mid energy.
- Use a polarity invert (Utility's invert L button) to check whether a layered element is fighting itself.
