---
id: subtractive-vs-fm-decision
title: Subtractive vs FM vs wavetable vs physical — decision guide
tags: [synthesis, theory, decision, primer]
synonyms: [which-engine, synth-choice, engine-selection, what-synth-should-i-use]
intent: shape-synthesis
related: [subtractive-synthesis-primer, fm-synthesis-primer, wavetable-synthesis-primer, physical-modeling-primer, granular-synthesis-primer]
spv: []
---

## Concept
Each synthesis engine has a sweet spot. Choosing the wrong engine for a target sound means hours fighting the instrument; choosing the right one means the patch falls together in minutes. This file is the quick-reference cheat sheet.

## Why it matters
The single biggest time-sink in synth programming is starting with the wrong engine. A producer asking for a "warm pad" on Operator (FM) will spend an hour failing — that's a Drift or Analog patch in 5 minutes. A producer asking for a "glassy bell" on Drift will get an okay approximation in an hour — Operator nails it in 2 minutes.

## How it sounds — quick map
- **Warm, fat, vintage, analog** → subtractive (Analog, Drift)
- **Glassy, metallic, bell, plucked, struck, digital, DX-style** → FM (Operator)
- **Evolving, modern, supersaw, growl, animated, EDM, hyperpop** → wavetable (Wavetable)
- **Bowed, plucked-string-with-feel, breathy, articulated** → physical modeling (Tension, Collision, Electric)
- **Textural, cinematic, frozen, granular pad, stretched** → granular (Granulator III)
- **Organ, harmonic, drawbar-style** → additive-ish (Operator algo 11, Sampler with Hammond)

## How to do it in Live 12 — by target sound

| Target sound | First reach | Backup |
|---|---|---|
| Warm pad | Drift, Analog | Wavetable basic saw + chorus |
| Supersaw lead | Wavetable | Drift (less stacked) |
| Sub bass (clean) | Operator sine, Bass | Wavetable basic sine |
| 808 / sub with bite | Operator + Saturator | Wavetable + Drive |
| Reese bass | Wavetable | Analog 2 OSC saw + Auto Filter |
| FM bell, mallet | Operator | Collision |
| Plucked string | Tension | Operator short modulator |
| Bowed string | Tension | Sampler with multisamples |
| Rhodes / electric piano | Electric, Operator | Sampler |
| Glassy modern pad | Wavetable | Operator algo 11 + reverb |
| Growl bass | Wavetable + LFO | Drift with LFO on filter |
| Cinematic texture | Granulator III | Hybrid Reverb conv mode |
| Drum synthesis (kick/snare/hat) | Drum Synths, Operator | Drum Sampler |

## Common producer recipes — when the request is ambiguous
- **"Make me a synth bass"** — default to subtractive (Drift or Analog) unless they say FM, growl, or specific reference.
- **"Make me a lead"** — wavetable supersaw if genre is EDM/festival/hyperpop; subtractive saw lead if trance/synthwave; FM if 80s pop/DX.
- **"Make me a pad"** — wavetable for modern/evolving; subtractive for warm/Juno; granular for cinematic/textural.
- **"Make this more interesting"** — add motion. Subtractive: filter LFO. Wavetable: position LFO. FM: modulator-level LFO. Granular: position spray.

## Related concepts
[[subtractive-synthesis-primer]], [[fm-synthesis-primer]], [[wavetable-synthesis-primer]], [[physical-modeling-primer]], [[granular-synthesis-primer]]
