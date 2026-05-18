---
id: design-pad
title: Designing a pad
tags: [sound-design, pad, recipe]
synonyms: [pad, slow-pad, evolving-pad, atmospheric-pad, string-pad, ambient-pad, swell, drone]
intent: design-sound
related: [drift, wavetable, ethereal-shimmery, warm-vintage, motion]
spv: [pad@keys]
---

## What producers mean
A pad is a sustained, slow-evolving chord or held-note element that fills the space behind the foreground parts. Pads usually have a slow attack (so they swell rather than punch in), long release, and some form of slow movement (filter LFO, chorus, position automation, slow detune). Producers say "pad", "swell", "string pad", "ambient pad", "lush chord bed", or "atmospheric drone". A good pad disappears as a foreground element and shows up as missing energy when muted.

## Recipe in Live 12 Suite
1. `createMidiTrack('Pad')`
2. `loadDevice` → `Drift` for warm analog pad, `Wavetable` for evolving modern pad, or `Sampler` with a strings/choir multisample for organic
3. For Drift (warm analog pad default):
   - Osc 1: Saw, Level 0 dB
   - Osc 2: Saw, Detune +7 cents, Level 0 dB (wide stack from oscillator drift alone)
   - Filter: OTA model, Cutoff 1.8 kHz, Resonance 5%
   - Filter envelope: Attack 1.5 s, Decay 3 s, Sustain 0.7, Release 4 s — slow filter swell is half the pad character
   - Amp env: Attack 1.2 s, Decay 2 s, Sustain 0.9, Release 3 s
   - LFO 1: Sine, Rate 0.15 Hz, modulate Filter Cutoff by 200 Hz (gentle, slow movement)
   - Voices: 8, polyphonic
4. Insert chain:
   - Chorus-Ensemble: Classic mode, Rate 0.3 Hz, Amount 30% (wide, slow)
   - EQ Eight: high-pass at 180 Hz to leave room for bass; bell -2 dB at 400 Hz to scoop mud; gentle high-shelf -1 dB at 8 kHz to soften
   - Reverb: Hall, Decay 4–6 s, Dry/Wet 35%, predelay 30 ms
   - Optional Auto Filter with LFO at 0.1 Hz over the whole signal for extra movement
5. Sidechain pad bus to kick on busy sections — Compressor with kick sidechain, ratio 4:1, fast attack, slow release
6. `applySpv` with `pad@keys` for polished character

## Variations
- "Ethereal / shimmer pad": switch to Wavetable, pick a vowel or formant table, automate Position slowly 0→100% over 16 bars, add a pitched-up reverb send (Reverb with Freeze + +12 octave Pitch shift) blended at 20%
- "String pad": use Sampler with a strings multisample, Attack 600 ms, slight Vibrato LFO on pitch (5 Hz, 8 cents)
- "Drone / ambient bed": Wavetable, hold one note, automate Position and filter very slowly, no Amp envelope decay
- "Dark pad": close filter to 800 Hz, raise low-shelf, lower the high-shelf — pad becomes a bed under bright leads
- "80s synth pad": Drift, add Chorus + heavy Plate reverb, slight detune, no movement modulation — static and lush

## When NOT to use this
Pads work in sustained or sparse arrangements. In dense, fast genres (drum & bass at full chops, busy trap, hardcore), a pad muddies the mid-range without adding anything audible — drop it or replace with a brief sustained string only on breakdowns. Also, never use a pad in place of a chord pluck — pads sustain and decay slowly; pluck arps decay fast. Avoid pads with attack times under 200 ms — that's not a pad, that's a chord stab.

## Common mistakes the agent should avoid
- Pad with no high-pass — pads pile bass-range energy that fights the bass and kick
- Static pad with no movement at all — sounds synthetic and "MIDI"; always add chorus + slow LFO or slow Position automation
- Too much reverb (>60% wet) — pads disappear into wash; aim for 25–40% wet
- Pad voiced in the same range as the vocal — drop the chord voicing an octave or thin out top notes to avoid masking
- Forgetting to sidechain — undcked pads compete with the kick for the same sustained energy
