---
id: formant-and-vocal-shaping
title: Formant and vocal shaping
tags: [synthesis, theory, formant, vocal, primer]
synonyms: [formant, vocal-synthesis, vocoder, voice-box, vowel-filter, talking-synth]
intent: shape-synthesis
related: [filter-fundamentals, wavetable-synthesis-primer, oscillator-fundamentals]
spv: []
---

## Concept
Formants are resonant peaks in a sound's spectrum that don't move when the pitch moves. In the human voice, formants are the resonances of the vocal tract — they're what make "ah" sound different from "ee" regardless of whether you sing the vowel at a high or low pitch. A **formant filter** is a bank of band-pass filters tuned to formant frequencies (typically 3-5 bands) that can be morphed between vowel positions.

## Why it matters
Formants are how synths talk. Whether it's a vocoder, a Daft Punk robot, a Snoop Dogg talkbox, or a "vocal" pad in a deep house track, the underlying technique is shaping the spectrum with formants. Understanding formants also makes you better at EQ — the resonances you boost or cut in vocal mixing are formants.

## How it sounds
- **Static formant**: a single vowel character — the sound seems to be "saying" a vowel.
- **Modulated formant**: morphing between vowels — "ah-eh-ee-oh-oo" — gives the classic talking-synth effect.
- **Formant-shifted vocal**: pitch-shifting only the formants while keeping the fundamental — used for gender/age changes on vocals.
- **High formant on bass**: vocal-bass hybrid (think the OG Roland TB-303 acid sound has formant-like resonance).

## How to do it in Live 12
- **Vocoder**: classic carrier+modulator vocoder. Carrier is your synth (saw with rich harmonics), modulator is a vocal mic input or sample. The vocoder applies the vocal's formant envelope to the synth.
- **Wavetable** has formant-style wavetables in the Vocal/Choir category and a **Formant shift** parameter (via Effect mode Bend on the oscillator).
- **EQ Eight** with several narrow resonant bell boosts can simulate a formant filter manually — tune bells to formant frequencies (e.g., for "ah": 800 Hz, 1200 Hz, 2600 Hz).
- **Auto Filter** in band-pass mode swept by an LFO gives a single-formant wah, not full vocal speech.
- **Voice Box** (Max for Live) is a dedicated vocal-resonance device.
- **Hybrid Reverb** convolution mode loaded with a vocal IR adds vocal coloration.

## Common producer recipes
- **Vocoder pad**: Vocoder, carrier = Wavetable saw rich, modulator = recorded "ahhh" vocal. Bands 16. Sustain. The synth "sings" the vocal phrase.
- **Vowel-morph lead**: Wavetable on a Vocal/Choir wavetable, LFO triangle 0.2 Hz → Position 70% depth. The lead morphs between vowels.
- **Daft Punk robot**: vocal input → Vocoder with carrier = sawtooth, low band count 8 for chunky robotic texture.
- **Talking bass**: Wavetable with vocal table, mod wheel → Position. Player "speaks" with the mod wheel during the bass line.
- **Manual formant EQ**: EQ Eight with three bells +6 dB at 700 Hz, 1100 Hz, 2500 Hz (the "ah" formant) on any sustained synth — instant vocal flavor.

## Related concepts
[[filter-fundamentals]], [[wavetable-synthesis-primer]], [[oscillator-fundamentals]]
