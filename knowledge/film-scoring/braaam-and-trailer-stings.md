---
id: braaam-and-trailer-stings
title: BRAAAM and trailer stings
tags: [film-scoring, technique, trailer, brass, impact]
synonyms: [BRAAAM, braam, inception horn, trailer hit, stinger, brass stab, impact hit, sting]
intent: shape-scoring-technique
related: [hans-zimmer, hybrid-scoring, taiko-and-cinematic-percussion, tension-release-pacing]
spv: []
---

## What it is
The deep, sustained low-brass note famously used in the Inception trailer (2010) and then adopted across the trailer industry. A "BRAAAM" is a single sustained pitch — usually a held minor third or perfect fifth — at the bottom of the brass register, with no melodic motion. It functions as punctuation: an exclamation point under an edit cut. Related forms: short impact stings (under one second), long sustained drones (8+ bars), and rhythmic stinger sequences (1-2 hits per bar across a sequence).

## Anatomy of a single hit
- **Body**: low brass cluster (horns + trombones + tuba + contrabass trombone) sustaining the same pitch or two pitches a fifth apart
- **Sub**: a sine wave or synth bass an octave below the brass, providing the unheard low end (40-60 Hz)
- **Transient**: a percussion hit — taiko, ensemble bass drum, or processed impact sample — placed at attack to give the sound a "snap"
- **Tail**: long reverb (3-6 s) with pre-delay (80-200 ms) so the dry attack stays clear, then blooms

## How to fake it in Live 12 stock devices
1. Track 1 — Operator: sine wave at A0 or B0 (27-31 Hz), short attack, long sustain, level set so it dominates the sub
2. Track 2 — Wavetable: saw wave at A1 (55 Hz), four-voice unison, Auto Filter LP 600 Hz, Saturator Analog Clip 4 dB for harmonic bite (you need the harmonics to be heard on small speakers)
3. Track 3 — sample-library low-brass sustain (or Tension Bow excitator on a brass-range patch with high inharmonicity) at A1, with a slow attack (200 ms) so the hit blooms
4. Track 4 — impact transient: a kick layered with a taiko sample, EQ Eight HPF 60 Hz, very short
5. Bus all four to a return — Hybrid Reverb hall mode, decay 4.5 s, pre-delay 120 ms, wet 35%, HPF on wet bus at 100 Hz so the low end stays mono and tight
6. Glue Compressor on the bus, ratio 2.5:1, slow attack 30 ms, release 200 ms, 2-3 dB GR to fuse the layers

## Variations
- **Down-pitch BRAAAM** — automate Pitch device -3 to -6 semitones across 4 bars for dread
- **Stutter BRAAAM** — Beat Repeat 1/16 chance 30% on the brass return for a rhythmic version
- **Reverse-into-impact** — reverse the brass sample, place it ending on the downbeat, then trigger the dry hit on beat 1

## When to invoke
User asks for "BRAAAM", "trailer hit", "Inception sound", "horn stab", "impact", "brass sting", "trailer cue".
