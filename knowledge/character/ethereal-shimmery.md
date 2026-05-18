---
id: ethereal-shimmery
title: Ethereal / Dreamy / Shimmery Character
tags: [character, reverb, modulation, ambient]
synonyms: [ethereal, dreamy, shimmery, lush, heavenly, floaty, wide, washy, angelic, atmospheric, cinematic, ambient]
intent: shape-character
related: [bright-air, dark-muffled]
spv: [ethereal@pad, dreamy@vocal, shimmer@guitar, lush@synth, wide@chord]
---

## What producers mean
Big space, long modulated tails, pitched-up harmonic content, stereo width — the sound feels "lifted" and three-dimensional. Distinguish from `bright-air` (which is purely tonal EQ): ethereal adds TIME (reverb/delay) and PITCH (octave-up shimmer) and MODULATION (chorus/movement). Often paired with a darker dry signal so the wet shimmer reads as separate atmospheric layer.

## How to achieve it in Live 12 stock devices
- Reverb (stock): large hall preset starting point, decay 4–8 s, predelay 30–60 ms, size large, diffusion high, high cut 6–8 kHz, low cut 200 Hz. Send-style, 25–40% wet on the send return.
- Shimmer (no stock dedicated device — build it): on a return track, Reverb → Frequency Shifter (mode=Pitch Shifter, +12 semitones, dry/wet 50%) → another Reverb (long decay). Feed back the second reverb's output into the first reverb's send for cascading octave-up tails.
- Chorus-Ensemble: type=Ensemble, amount 30–50%, rate slow 0.3–0.8 Hz, on the return or the source — widens and adds the "lush" detuned movement.
- Delay: ping-pong, time 1/4 or 1/8 dotted, feedback 35–50%, filter band-pass 400 Hz–4 kHz, sync on. Sets motion.
- Auto Filter on the reverb return: low-pass with envelope follower from source — duck the wash when source is loud so it blooms in gaps.
- EQ Eight on return: high-pass 250 Hz (avoid muddy wash), low-pass 8 kHz, bell +2 dB at 6 kHz for "shimmer sparkle".

## When to use
Pads, ambient guitar (ala Eno/post-rock), vocal "atmosphere" layers, cinematic transitions, breakdowns, ballad outros, anything tagged "dreamy" or "cinematic".

## When NOT to use
Tight, percussive, or rhythmically-critical sources — reverb tails smear transients. Don't ethereal-ify a kick, snare, bass, or rap vocal lead. Also avoid for `clean-modern` requests — modern productions use tight short reverbs, not long washes.
