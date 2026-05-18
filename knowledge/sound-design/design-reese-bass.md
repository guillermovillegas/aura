---
id: design-reese-bass
title: Designing a Reese bass
tags: [sound-design, bass, recipe, dnb]
synonyms: [reese, reese-bass, detuned-bass, neuro-bass, dnb-bass, drum-and-bass-bass, growling-bass]
intent: design-sound
related: [wavetable, bass, fat-bass-weight, design-sub-bass, aggressive-distorted]
spv: [reese@bass]
---

## What producers mean
A Reese is two (or more) detuned sawtooth waves played together at the same pitch — the detuning creates beating and movement, producing the distinctive growl that defines drum & bass, neurofunk, and aggressive UK bass music. Producers say "Reese", "growl bass", "detuned bass", or "DnB bass". A modern Reese is typically processed heavily (multiband distortion, resampling, layering) but the core sound is just two saws and detune.

## Recipe in Live 12 Suite
1. `createMidiTrack('Reese Bass')`
2. `loadDevice` → `Wavetable` (best modulation flexibility) or `Bass` device (faster preset-driven)
3. For Wavetable:
   - Osc 1: Basic → Sawtooth, Position 0, Volume 0 dB
   - Osc 2: Basic → Sawtooth, Position 0, Detune -7 to -12 cents, Volume 0 dB
   - Sub osc: on, Sine, -12 semi, Volume -8 dB (provides clean sub fundamental)
   - LFO 1: Sine, Rate 0.3 Hz, modulate Osc 2 Detune by ±10 cents (slow detune movement = animated Reese)
   - Filter 1: LP24, Cutoff 1.2 kHz, Resonance 10%, Drive Medium
   - Amp env: Attack 5 ms, Decay 200 ms, Sustain 1.0, Release 150 ms
   - Voices: 1 (mono), Glide off
4. Insert chain:
   - EQ Eight: high-pass at 30 Hz, low shelf -3 dB at 200 Hz to leave room for the sub layer
   - Multiband Dynamics in upward mode OR a Saturator (Analog Clip, Drive 6–10 dB)
   - Utility: Width 100% on the highs only — keep the bass mono below 150 Hz. Use Utility's Bass Mono control or split with EQ Eight stereo mode
   - Optional: Pedal (Overdrive) for grit
5. Split bass into two tracks for control:
   - Sub-only track: design-sub-bass recipe, mono, low-passed at 80 Hz
   - Mid-only track: this Reese recipe, high-passed at 100 Hz
6. `applySpv` with `reese@bass`

## Variations
- "Neuro bass": after the Reese, render to audio and resample — load back into Simpler, re-pitch, add another Saturator + EQ. The resampling step is what gives neuro its layered, designed character
- "Wobble Reese": replace LFO modulation of detune with LFO on filter cutoff at 1/4 or 1/8 rate, tempo-synced
- "Soft Reese / liquid DnB": close filter cutoff to 700 Hz, reduce Drive, add Chorus at 15% for smoother movement
- "Two-octave Reese": add a third oscillator pitched up 12 semitones at low level for top-end presence
- "Fast / aggressive Reese": shorten LFO rate to 2 Hz, raise filter resonance, add a band-pass Auto Filter sweeping the mid-range

## When NOT to use this
Reese basses occupy a huge frequency range (40 Hz to 4 kHz) and dominate any mix they're in. Don't use a Reese in vocal-led pop, lo-fi, acoustic, or any genre where the bass should be a supporting fundamental — switch to design-sub-bass or design-fat-bass instead. Also, never play a Reese as full chords — it muddies instantly. Reese basses are monophonic by tradition for a reason.

## Common mistakes the agent should avoid
- Detuning by too much (>25 cents) — the bass goes from "growl" to "out of tune"
- Leaving the Reese stereo below 150 Hz — phase cancellation on mono playback eats the low end
- Skipping the sub layer — a Reese alone has weak sub; always layer with a pure sub or use Wavetable's sub osc
- Forgetting to high-pass at 30 Hz — Reese saws contain inaudible content that wastes headroom
- Playing chords — Reese is a monophonic bass; chord movement should come from a separate pad/lead
