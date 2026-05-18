---
id: design-sub-bass
title: Designing a sub bass
tags: [sound-design, bass, recipe]
synonyms: [sub, 808, sub-bass-design, low-end-bass, pure-sub, deep-bass, design-sub]
intent: design-sound
related: [sub-bass-presence, fat-bass-weight, bass, operator, wavetable, design-reese-bass]
spv: [sub@bass]
---

## What producers mean
A "sub bass" is the pure low-frequency fundamental of a track — energy concentrated below ~80 Hz, with little or no audible harmonic content. The listener feels it more than hears it; on phones and laptops it almost disappears. Sub is mono, low-passed, and tuned to the song key. It's distinct from a "fat bass" (which has harmonic body and presence) and from an "808" (which is a sub with a tuned transient and often a touch of saturation).

## Recipe in Live 12 Suite
1. `createMidiTrack('Sub Bass')`
2. `loadDevice` on the new track → `Operator` (cleanest), or `Bass` device (faster), or `Wavetable` with the basic sine table
3. If using Operator, `setDeviceParam` adjustments:
   - Algorithm: single carrier (algo 11 — operators in parallel, only A active)
   - Oscillator A: Sine wave, Coarse = -12 (one octave down), Level 0 dB
   - Operators B, C, D: Level fully down (no modulation, no harmonics)
   - Output: Volume around -8 dB (leave headroom)
   - Filter: LP24, Cutoff ~80 Hz, Resonance 0
   - Amp envelope: Attack 0 ms, Decay 80 ms, Sustain 1.0, Release 100 ms
   - Voices = 1, Retrigger on, Glide off (or 50 ms glide for slide subs)
4. Add Utility after the synth: Width = 0 (mono-summed)
5. Add EQ Eight: high-pass at 25–30 Hz, 48 dB/oct, to drop inaudible rumble
6. `applySpv` with `sub@bass` to add the standard sub-saturation parallel chain

## Variations
- For a "punchy 808": layer a Drum Synth Kick set to short Decay 60 ms in front, or add Drum Buss on the bass channel with Transient +0.5, Boom on at the note frequency, Amount 5
- For a "gliding 808": Voices = 1, Retrigger off, Glide 80–120 ms, play overlapping MIDI notes for slides
- For a "distorted 808": insert Saturator AFTER the low-pass — Type Analog Clip, Drive 8–14 dB, then a final low-pass at 120 Hz to tame the new harmonics. Or use the Bass device's built-in Drive macro
- For "sub with implied harmonics on small speakers": parallel send to a Saturator (Soft Sine, Drive 12 dB) followed by EQ Eight band-pass 100–250 Hz, return blended at -12 dB
- For "tonal 808 with body across small speakers": replace pure sub recipe with design-fat-bass — pure sub is the wrong tool when the listener must hear pitch on a phone

## When NOT to use this
A sub is mono and low-passed. If the producer needs the bass note to be heard on a phone speaker, a laptop, or earbuds at low volume, harmonics are required — switch to design-fat-bass, or layer this sub under a mid-range bass that carries the pitch. Don't use a pure sub on lo-fi or vintage tracks where modern sub weight is stylistically wrong.

## Common mistakes the agent should avoid
- Forgetting the high-pass at 25–30 Hz — inaudible rumble eats headroom and confuses the limiter
- Leaving the sub stereo — phase cancellation on mono playback kills the low end entirely
- Tuning the sub to the wrong octave — sub fundamentals below ~28 Hz are inaudible on most systems; play in the C1–C2 range, not C0
- Using a sawtooth and trying to EQ down to a sub — start from a sine; you can always add harmonics, you can't cleanly remove them
