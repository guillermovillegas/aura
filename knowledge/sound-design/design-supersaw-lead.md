---
id: design-supersaw-lead
title: Designing a supersaw lead
tags: [sound-design, lead, recipe]
synonyms: [supersaw, super-saw, big-lead, festival-lead, edm-lead, trance-lead, hardstyle-lead, hands-up-lead]
intent: design-sound
related: [wavetable, bright-air, clean-modern, design-pluck]
spv: [supersaw@lead]
---

## What producers mean
A supersaw is a stacked-detuned-sawtooth lead — typically 7 saws, slightly detuned and spread in stereo, producing the huge, chorused, harmonic wall that defines trance, festival EDM, future bass chord work, and hardstyle leads. It is bright, wide, and intentionally rich in upper harmonics. Producers may say "big lead", "festival lead", "JP-8000 saw", or just "make it sound like a saw stack".

## Recipe in Live 12 Suite
1. `createMidiTrack('Supersaw Lead')`
2. `loadDevice` → `Wavetable` (Operator and Drift cannot produce true supersaws easily)
3. `listLivePresets` for a Wavetable preset close to "Supersaw Lead" as the starting point if available
4. `setDeviceParam` adjustments from init:
   - Osc 1: wavetable = Basic → Sawtooth, Position 0
   - Unison: Mode = Classic, Voices = 7, Detune ~25 (15–35 range), Spread = 100
   - Osc 2: same sawtooth, Detune -12 semitones (sub layer) at Volume -8 dB
   - Sub osc: on, Square, -12 semi, Volume -12 dB (adds weight)
   - Filter 1: LP24, Cutoff ~10 kHz wide open, Drive Low
   - Amp env: Attack 5 ms, Decay 200 ms, Sustain 0.9, Release 300 ms
   - Env 2 → Filter Cutoff, modest amount for a slight bite at the start
5. Insert chain after Wavetable:
   - Chorus-Ensemble: Classic mode, Rate 0.4 Hz, Amount 25%
   - EQ Eight: high-pass at 200 Hz to leave room for bass; bell +2 dB at 6 kHz for sparkle
   - Reverb: small Hall, Dry/Wet 15%, predelay 20 ms
6. `applySpv` with `supersaw@lead` for the polished hands-up character

## Variations
- "Pluck supersaw" (future bass chord stab): Amp env Attack 1 ms, Decay 250 ms, Sustain 0, Release 200 ms; play chord-shaped MIDI; route to sidechain ducker
- "Trance gate supersaw": after the synth add an Auto Pan (square LFO) or rhythmic gate at 1/16, plus a longer Hall reverb to fill gaps
- "Hardstyle screech": pitch the lead up an octave, drive a Saturator hard (Analog Clip, Drive 12 dB), and band-pass 800 Hz–6 kHz before re-equalising
- "Wider lead": raise Unison Spread to 100 and add Utility with Width 130% post-chorus; keep mono compatibility checked
- "Darker supersaw": close the LP24 cutoff to 4–5 kHz and reduce the +2 dB 6 kHz bell

## When NOT to use this
Supersaws clash with busy mid-range arrangements — if the song already has dense rhythm guitars, big strings, or a busy vocal, a supersaw will mud everything between 200 Hz and 5 kHz. In that case use a single saw with light unison (3 voices, low detune), or pick a pluck/Drift lead. Also wrong for lo-fi, vintage, or organic acoustic productions — the supersaw is a modern, processed sound.

## Common mistakes the agent should avoid
- Forgetting the high-pass at 200 Hz — supersaws eat bass headroom otherwise
- Too much Detune (>40) — sound becomes "wobbly out of tune" rather than rich
- Adding too many effects (multiple choruses, big reverb, delay, distortion) — the supersaw already has its character; pile-up makes it indistinct
- Building from Operator or Drift — they cannot stack saws this way; always reach for Wavetable
