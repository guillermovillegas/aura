---
id: program-a-kick-from-scratch
title: Program a kick drum from scratch
tags: [sound-design, drum, kick, walkthrough, drum-synths, operator]
synonyms: [kick, kick-drum, bass-drum, 909-kick, 808-kick, punchy-kick, synthesized-kick]
intent: shape-sound-design
related: [drum-synths, operator, noise-and-percussion-synthesis, design-percussive-transient, program-a-808]
spv: []
---

## Target sound (what we're after)
A synthesized kick: a tonal **body** (a sine wave with a fast pitch envelope) + a **transient click** (filtered noise burst at the start). The body provides the low-end thump; the click provides the audible attack that lets the kick cut through on small speakers. Tuned to fit the song's key, with the body fundamental usually 50-60 Hz for house/techno or 40-50 Hz for trap.

## Reference tracks
- House / techno: any TR-909-style kick from a Drumcode release
- Tech house: FISHER, Solid Grooves — tight punchy mid-forward kicks
- Trap: see [[program-a-808]] for 808-style kick-bass hybrids
- Drum and bass: hard tight kicks from Noisia, Camo & Krooked

## Step-by-step in Live 12
Two paths — Path A (Drum Synth Kick, faster) and Path B (Operator + noise, fully manual).

### Path A: Drum Synth Kick (recommended for speed)
1. Inside a **Drum Rack**, load **Drum Synths → Kick** on a pad (e.g., C1).
2. Settings:
   - Frequency: 55 Hz (body fundamental — adjust to song key, e.g., 49 Hz for A1, 65 Hz for C2)
   - Click: 50% (attack click level)
   - Decay: 350 ms (kick tail length)
   - Pitch: pitch envelope amount, set to ~40% (initial pitch drop)
   - Velocity → Click: 100% (harder hits = more click)
3. Add **Saturator** on the kick chain: Soft Sine, Drive 4 dB.
4. Add **EQ Eight** on the kick chain: HP 12 dB at 30 Hz, bell +2 dB at 60 Hz (body), bell +2 dB at 3 kHz (click clarity), -2 dB at 300 Hz (clean mud).
5. Add **Glue Compressor**: ratio 4:1, threshold -10 dBFS, attack 10 ms, release 50 ms, makeup 2 dB.

### Path B: Operator + noise (manual two-layer)
1. Create **Drum Rack**. Add a chain "Kick Body" and a chain "Kick Click".
2. **Kick Body chain**: load **Operator**.
   - Algo 1, A sine carrier, ratio 1, level 0.
   - Pitch envelope: initial **+12 semi** (pitch starts an octave above), Decay **30 ms** to 0.
   - A amp envelope: Attack 0, Decay **300 ms**, Sustain 0, Release 100 ms.
   - This is the body — a quick pitched sine thump.
3. **Kick Click chain**: load **Drum Synth Hi-hat** or another Operator with noise.
   - Drum Synth Hi-hat: short decay 8 ms, HP at 1.5 kHz, level -8 dB.
   - Acts as the attack transient on top of the body.
4. In the Drum Rack, balance chain volumes: Body around 0 dB, Click around -10 dB (the click should be audible but not dominant).
5. Add Saturator, EQ Eight, Compressor after the Drum Rack same as Path A.

## Why this works (the synthesis principle)
A kick has two perceptual layers: the **body** (the pitched sub-thump at 40-70 Hz) and the **attack** (the click that occurs in the first 5-15 ms). The body gives the kick its weight; the click gives it cut. Without the click, the kick disappears on phone speakers (the body is below most small-speaker reproduction). Without the body, the kick has no weight in clubs. The pitch envelope on the body simulates the membrane physics of a real kick drum: when a beater hits a drumhead, the head's tension and the air column inside the shell make the pitch start slightly higher and drop in tens of milliseconds. That pitch drop is what the ear identifies as "kick-like". See [[noise-and-percussion-synthesis]] for kick anatomy and [[envelope-fundamentals]] for the pitch envelope theory.

## Variations
- **Tech house punchy kick**: Drum Synth Kick frequency 60 Hz, click 70%, decay 220 ms, Saturator Drive 5 dB — see [[tech-house]].
- **Techno kick (drier, longer)**: frequency 50 Hz, click 30%, decay 500 ms, no high-end boost — keep it dark.
- **Trap kick (often replaced by 808)**: short percussive kick layered with an 808 sub — see [[program-a-808]].
- **Drum and bass kick**: short decay 180 ms, click 80%, frequency 55 Hz, heavy mid boost +3 dB at 3 kHz.
- **Lo-fi kick**: add Vinyl Distortion or Redux after — degrades the digital edge.

## Related concepts
[[noise-and-percussion-synthesis]], [[envelope-fundamentals]], [[drum-synths]], [[operator]], [[program-a-808]], [[design-percussive-transient]]
