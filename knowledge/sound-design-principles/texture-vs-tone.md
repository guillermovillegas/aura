---
id: texture-vs-tone
title: Texture vs tone
tags: [sound-design, principle, texture, tonal, pitched, atmospheric]
synonyms: [texture vs tone, pitched vs unpitched, tonal sound, atmospheric, melodic vs textural, drone vs melody]
intent: shape-sound-design-principle
related: [narrative-function-of-sound, noise-as-instrument, harmonic-series-fundamentals]
spv: []
---

## Two ends of a spectrum
- **Tonal** — pitched, melodic, with a clear fundamental frequency. The listener can sing it. Examples: a piano note, a bassline, a vocal melody, a synth lead.
- **Textural** — atmospheric, often unpitched or with diffuse pitch, no clear melodic identity. Felt as character or color rather than as notes. Examples: a granular pad, room tone, white-noise wash, distorted drone.

Most real sounds sit somewhere on the spectrum between pure tone and pure texture. Designing intentionally toward one end or the other shapes the listener's relationship with the sound.

## Tonal characteristics
- Clear fundamental + integer-multiple harmonics
- Definite pitch (Western audiences can identify "what note is this?")
- Defined transient (the brain can pinpoint when each note starts)
- Often a clear melodic role (hook, harmony, bass)

## Textural characteristics
- Diffuse or absent fundamental
- Inharmonic partials, noise components, complex spectra
- Soft or absent transient (drifts in without a clear start)
- No melodic role; serves as atmosphere, motion, color

## Designing toward tonal
- Use simple synthesis (sine, saw, triangle) with clear harmonic content
- Defined ADSR with fast-enough attack to perceive note starts
- Tight pitch (no detuning or wide unison)
- Spectral content focused in mid range
- Examples: Operator basic sine bell, Wavetable saw lead, Drift triangle bass

## Designing toward textural
- Detune heavily (multiple oscillators at different cents offsets)
- Granular synthesis with random grain start positions
- Layer noise generators
- Slow attacks and long releases (no transient identity)
- Heavy modulation, slowly evolving filter
- Process with reverb, delay, and saturation to smear pitch identity
- Examples: Granulator III with random position, Wavetable detune 50 cents with chorus and reverb, processed field recording

## When to use each

### Use tonal sounds for
- Hooks, melodies, basslines, leads, chord parts — anything where note identity matters
- Communicating harmonic motion (the chord change is the message)
- Rhythmic patterns where the pulse needs to land cleanly

### Use textural sounds for
- Atmospheres, beds, room tones, ambient sections
- Tension and dread (texture suggests something is happening without clear note content)
- Smoothing transitions (textural wash blurs the boundary between sections)
- Mixing relief — when the track is full of tonal content, a textural pad provides ear relief

## Blurring the line
Some of the most interesting sound design lives between the categories:
- A pad with detuned voices, just enough to perceive pitch but with shimmer (Sigur Ros aesthetic)
- A bass with a heavily distorted, partly textural attack and a clean tonal sustain (modern trap bass)
- A vocal with reversed reverb tail (tonal voice becoming textural before each phrase)
- A granular synthesis pad scanning slowly through pitched material (tonal-becoming-textural-becoming-tonal as position moves)

The deliberate ambiguity is the design choice.

## How to evoke in Live 12 stock devices

### Tonal recipe
- Wavetable with saw at 100% level, single voice, no detune, Auto Filter LP 4 kHz mild resonance, ADSR attack 5 ms decay 200 ms sustain 0.8 release 200 ms, Hybrid Reverb plate 1.4 s 15% wet

### Textural recipe
- Granulator III loaded with a field recording or a sustained note from another instrument, grain size 80 ms spray 60 ms position automated slowly, pitch +/- 2 octaves randomized, voices 8, Hybrid Reverb hall 4 s 40% wet, Auto Pan slow 0.05 Hz width 30%

### Hybrid recipe
- Wavetable with two oscillators detuned +/- 5 cents, slow LFO on filter cutoff 0.1 Hz depth 30%, slight pitch modulation 5 Hz depth 8 cents, Auto Filter LP 3 kHz res 0.2, into Hybrid Reverb plate 2.5 s 25% wet — pitched enough to perceive note, textural enough to feel atmospheric

## Common pitfalls
- **All tonal sounds** — the mix has clear notes everywhere but no atmosphere; feels cold
- **All textural sounds** — the mix has lots of mood but no clear musical statement
- **Texture pretending to be tone** — a granular pad with diffuse pitch playing the bassline role; the listener can't follow the harmonic motion

## When to invoke
User asks "atmospheric", "textural", "ambient", "pitched", "tonal", "make it melodic", "pad vs lead", "noise or pitch".
