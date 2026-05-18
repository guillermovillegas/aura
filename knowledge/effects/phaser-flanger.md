---
id: phaser-flanger
title: Phaser and Flanger
tags: [effects, phaser, flanger, modulation, motion]
synonyms: [phasey, jet sound, swirly, sweepy, jet plane, flange, phase shift, whoosh, comb sweep, modulated]
intent: shape-effect
related: [chorus-and-doubling, movement-modulation, auto-filter-movement]
spv: [phased@motion, flanged@motion, swirly@motion, jet@effect]
---

## What producers mean
Phaser and flanger both produce moving notches in the frequency response, but the physics differ. Phaser uses all-pass filters creating non-harmonic notches — sounds "swirly", "watery", "phasey" — common on Rhodes, clean guitar, drum buses for subtle motion. Flanger uses a very short modulated delay (1–10 ms) producing harmonically-spaced comb notches — sounds metallic, "jet plane", "whoosh", more aggressive than phaser. Both shine when automated through a build or used statically with moderate feedback to add character. "Swirly" usually means phaser; "jet sound" usually means flanger with high feedback.

## How to achieve it in Live 12 stock devices
Classic subtle phaser (Rhodes, electric piano, clean guitar):
1. `loadDevice` **Phaser-Flanger**, Mode **Phaser**, Stages **6**, Rate **0.3–0.6 Hz**, Amount **40%**, Feedback **20%**, Dry/Wet **35%**.
2. Center frequency around **800 Hz–1.5 kHz**.

Slow evolving phaser (pads, ambience):
1. **Phaser-Flanger** in Phaser mode, Rate **0.08 Hz** (synced 4 bars), Amount **70%**, Feedback **30%**, Stages **12**.
2. Width 100%, Dry/Wet **45%** — gives the long swept whoosh feel.

Jet flanger (transitions, drum fills, builds):
1. **Phaser-Flanger**, Mode **Flanger**, Rate **0.15 Hz**, Amount **80%**, Feedback **70%** (just under self-oscillation).
2. Delay Time **2–4 ms**. Dry/Wet **50%**.
3. Automate Feedback from 30% → 85% across two bars for the classic "jet takeoff" into a drop.

Static metallic flange (special tone color):
1. **Phaser-Flanger** Flanger mode, Rate **0 Hz** (Amount also low), Feedback **60%**, fixed Delay Time.
2. Produces a static comb-filter tone — useful on snare or vocal effect track for robotic character.

Drum buss subtle phaser (groove width):
1. Send drum bus to a return with **Phaser-Flanger** Phaser mode, Stages 4, Rate **0.2 Hz**, Amount 30%, Feedback 15%.
2. Return at −18 dB — barely perceived motion that makes the loop feel alive.

LFO-controlled flange (creative motion):
1. **Phaser-Flanger** Flanger, internal rate at 0. `loadDevice` **LFO** mapped to Phaser-Flanger Amount or Delay Time. LFO synced to 1 bar, sine shape — produces musical pulses.

Producer phrase → recipe:
- "Make it phasey" → Phaser mode, 0.3 Hz, 30–40% mix.
- "Jet sound" → Flanger high feedback, automate amount.
- "Swirly pad" → 12-stage Phaser at very slow rate.
- "Whoosh into the chorus" → Flanger feedback automation across one bar.

Aura: `applySpv` "phasey" loads the 6-stage Phaser at moderate settings; `applySpv` "jet flange" auto-loads the build-up Flanger with Feedback automation lane primed.

## When to use
Rhodes, clean electric guitar (signature uses), pads needing motion, drum bus subtle widening, transitions and risers (flanger sweeps into drops), creative vocal FX sends. Synth leads benefit from gentle phaser to avoid the static "preset" feeling.

## When NOT to use
Bass and kick (destroys low-end definition, creates phase chaos). Lead vocals where intelligibility matters (use chorus or doubler instead). Drum transients you want to keep punchy — comb filtering smears attacks. Avoid stacking phaser AND flanger AND chorus on the same source — the modulation interferes and the sound becomes seasick.
