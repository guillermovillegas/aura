---
id: design-fm-bell
title: Designing an FM bell
tags: [sound-design, keys, fm, recipe]
synonyms: [fm-bell, bell, mallet, glockenspiel, music-box, kalimba, dx-bell, glass-bell, tine]
intent: design-sound
related: [operator, ethereal-shimmery, metallic-cold, bright-air]
spv: [bell@keys]
---

## What producers mean
An FM bell is a struck, metallic tonal sound: percussive attack, fast decay on the upper harmonics, slower decay on the fundamental. Bells are inharmonic — the partials are not whole-number multiples of the fundamental — which is what gives them that distinctive non-pitched "tine" quality. Producers ask for FM bells when they want pop sparkle accents, music-box intros, kalimba-style melodies, or DX-7 bell tones (think Take On Me, modern lo-fi hip-hop, 80s ballads).

## Recipe in Live 12 Suite
1. `createMidiTrack('FM Bell')`
2. `loadDevice` → `Operator`
3. `setDeviceParam` from init:
   - Algorithm: pick algo 1 (D → C → B → A serial) for classic bell, or algo 4 (B and D both into A) for richer bell with two modulators
   - Operator A (carrier): Sine, Coarse 1, Level 0 dB
   - Operator B (modulator into A): Sine, Coarse 3.5 (inharmonic ratio), Level around -10 dB
   - Operator B envelope: Attack 0 ms, Decay 400 ms, Sustain 0, Release 400 ms (modulator decays fast → harmonics drop off, fundamental remains)
   - Operator A envelope: Attack 0 ms, Decay 2.5 s, Sustain 0, Release 1.5 s (long tail on fundamental)
   - Optional Operator D: Sine, Coarse 11, Level -18 dB into algo path for high glassy chime
   - Filter: off, or LP24 wide open at 20 kHz
   - Voices: 8, polyphonic
4. Insert chain after Operator:
   - Reverb: Hall, Decay 3 s, Dry/Wet 30%, predelay 30 ms
   - Ping Pong Delay: 1/4 dotted, Feedback 25%, Dry/Wet 18%
   - EQ Eight: bell +3 dB at 4 kHz for shimmer, gentle high-pass at 100 Hz
5. `applySpv` with `bell@keys` for the polished sparkle character

## Variations
- "Music box": shorten Op A decay to 1 s, raise Op B ratio to 4 or 5, drop Reverb to Small Room
- "Kalimba / thumb piano": Op B ratio 2, Op B level lower (-14 dB), Op A decay 800 ms, low-pass to 6 kHz, less reverb
- "Glass bell / wine glass": Op B ratio 14, very low Op B level, very long Op A decay (5 s), heavy reverb
- "DX-7 electric piano bell hybrid": Op B ratio 1 (harmonic, makes it more Rhodes-like) + Op D ratio 14 for bell sparkle on top
- "Lo-fi bell": after the Reverb add a Saturator (Soft Sine, Drive 6 dB) and a Vinyl Distortion or Redux for grit

## When NOT to use this
Bells sit in the same upper register as cymbals, vocal sibilance, and hi-hats. On a busy mix with bright vocals and active percussion, an FM bell often clashes — pick a darker patch (lower Op B ratio, low-passed) or skip it. Avoid FM bells for warm/vintage analog moods — they read as digital and 80s; Drift or a sampled celesta will fit better. Don't use a sustained bell as a pad — bells are struck and decaying by nature.

## Common mistakes the agent should avoid
- Setting Op B Sustain higher than 0 — it sustains the harmonics and kills the "bell decay" character
- Using an integer modulator ratio (1, 2, 3) when an inharmonic ratio is what makes it sound like a bell
- Wide stereo bells at the low end of the keyboard — bells below C3 sound muddy and the inharmonics clash with bass
- Skipping reverb — dry bells sound thin and "MIDI"; bells need air
