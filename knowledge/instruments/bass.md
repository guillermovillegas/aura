---
id: bass
title: Bass (Live 12 Suite dedicated bass instrument)
tags: [instrument, synth, bass]
synonyms: [bass-device, ableton-bass, 808-synth, growl-synth, modern-bass-synth]
intent: pick-instrument
related: [wavetable, operator, drift, sub-bass-presence, fat-bass-weight, design-sub-bass, design-reese-bass]
spv: []
---

## What it is
Bass is the dedicated bass instrument added in Live 12 Suite. It is a focused, opinionated synth built specifically for low-end roles: two oscillators (one tuned for sub, one for harmonic content), a sub generator, a filter optimised for bass curves, transient/click control, and a built-in distortion stage. Macros are pre-mapped to the parameters bass players actually touch — Sub Level, Tone, Drive, Click — so dialling in a usable bass takes seconds, not patch-design minutes.

## Best for
- 808 subs with body and weight in one device — sub + low-passed harmonic + tuned click
- Trap and drill 808s with controllable transient ("Click" parameter)
- Modern bass-music growls when speed of iteration matters more than total flexibility
- Plucky basses for pop/hip-hop where one preset + macro tweaks is the whole job
- Gliding 808s — built-in monophonic glide that's faster than rigging it in Wavetable
- Reggaeton / Latin bass tones — round, low-passed, slightly distorted

## Worst for
- Deep modulation sound design (Wavetable wins — Bass has fewer mod sources)
- Resynthesised wavetable timbres, vowel basses, formant work — Wavetable
- FM-bite basses with audible inharmonic attack — Operator
- Static analog warmth without modern processing — Drift

## Starting points
From Bass's factory library in Live 12 Suite:
- 808 → "Trap 808", "Hard 808", "Distorted 808" for hip-hop/trap low end
- Sub → "Pure Sub", "Sub Slide" for clean fundamental-only roles
- Growl → "Wobble Bass", "Growl Lead" for bass-music duties
- Pluck → "Plucky Bass", "Funk Bass" for short, percussive bass parts
- Reese → "Reese", "Modulated Reese" for DnB-leaning Reese tones

## When the user says…
- "808", "trap 808", "hip-hop bass" → Bass, 808 category
- "Sub", "just a sub", "low-end only" → Bass, Sub category — or design-sub-bass recipe
- "Gliding 808", "slide 808" → Bass, 808 preset, mono + glide on
- "Distorted 808" → Bass with Drive turned up, or 808 preset with built-in saturation
- "Modern bass, quick" → Bass before Wavetable when iteration speed matters
- "Reggaeton bass" → Bass, Pluck or 808 category, low-pass tightened

## Agent workflow
1. `createMidiTrack('Bass')`
2. `loadDevice` → `Bass`
3. `listLivePresets` filtered by Bass + category (808 / Sub / Growl / Pluck), load the closest preset
4. `setDeviceParam` on the four pre-mapped macros: Sub, Tone, Drive, Click — these cover ~80% of asks
5. Apply `sub-bass-presence` or `fat-bass-weight` SPV depending on whether the producer wants felt vs heard low-end

## Choosing Bass vs alternatives
- Vs Wavetable for 808s: Bass is faster (one device, pre-mapped macros). Wavetable wins when you need Position automation or unusual modulation
- Vs Operator: Bass for modern preset-driven low end; Operator for FM-bite basses with audible inharmonic attack
- Vs Drift: Bass for modern processed bass; Drift for classic analog bass tones (Juno, Moog)
- Default rule: if the producer says "I just want a good 808/sub fast", reach for Bass first
