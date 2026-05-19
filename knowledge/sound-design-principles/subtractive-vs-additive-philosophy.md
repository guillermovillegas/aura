---
id: subtractive-vs-additive-philosophy
title: Subtractive vs additive philosophy
tags: [sound-design, principle, subtractive, additive, synthesis]
synonyms: [subtractive vs additive, filter from complex, build from simple, additive synthesis, subtractive synthesis, sound design approach]
intent: shape-sound-design-principle
related: [layering-principles, harmonic-series-fundamentals, frequency-real-estate]
spv: []
---

## Two approaches, same goal
There are two opposite philosophies for arriving at a target sound: SUBTRACT from something complex (start rich, take away) or ADD to something simple (start sparse, build up). Both can reach the same destination, but the paths differ in process and discoverability.

## Subtractive
Begin with a harmonically rich source — a sawtooth wave, a noise sample, a sampled instrument with broadband content. Use filters, EQ cuts, and gating to remove unwanted content. The traditional analog-synth approach.

**Pros**
- Quick to reach a usable sound
- The character of the source dominates; you sculpt around an existing identity
- Familiar workflow (this is what virtually every analog synth does)

**Cons**
- Limited to what's already in the source; you can subtract but you can't create what isn't there
- A saw-and-filter sound has the saw's fundamental character no matter what you do

## Additive
Begin with simple components — sine waves, single grains, individual partials — and layer them to build up complexity. The Operator FM approach is partly additive; granular synthesis is additive at the grain level; physical modeling adds resonances together.

**Pros**
- Total control over the harmonic spectrum; you put exactly the harmonics you want, at the levels you want
- Creates timbres that don't exist in any acoustic source
- Easier to design "impossible" sounds (a bell with the attack of a piano, a brass that sustains forever)

**Cons**
- Slow; can take dozens of layers and detailed level/envelope work
- Easy to make a thin, sterile sound by missing necessary components
- Hard to make organic-sounding results without sampling some real-world starting material

## When each fits

### Use subtractive when
- You have a clear reference source whose character you want
- You're working with sampled material (recorded instruments, vocals, field recordings)
- You need to fit a sound into a mix slot quickly
- The brief is "make this sound darker / brighter / less harsh"

### Use additive when
- You're designing something with no real-world analog (sci-fi textures, fictional instruments)
- You need precise harmonic control (specific harmonics emphasized, others suppressed)
- The brief is "design a sound from scratch with X harmonic character"
- You're working with FM, granular, or physical-modeling instruments where additive principles dominate

## In practice — hybrid
Most professional sound design combines both. Start with a sampled source (sound has identity). Subtract unwanted content via filter and EQ. ADD complementary layers (sub harmonics from a sine, air from noise, transient from a click sample). The result is neither pure subtractive nor pure additive.

## How to evoke in Live 12 stock devices
- **Subtractive starting point**: Sampler or Wavetable with saw or noise; Auto Filter LP24 with cutoff swept manually; EQ Eight cutting unwanted bands
- **Additive starting point**: Operator with multiple operators set to harmonic ratios (1:1, 1:2, 1:3, 1:4) with individual levels; or layered sine Operator tracks per harmonic
- **Hybrid**: a sampled piano in Sampler (the source), processed through Auto Filter to subtract, plus an Operator sine layer at one octave below for additive sub support, plus a noise air layer (Operator Noise) HP at 6 kHz for additive sparkle

## Common pitfalls
- **Choosing one philosophy religiously** — both have strengths; pick per sound, not per identity
- **Subtractive with the wrong source** — if you want a glassy bell, no amount of filtering a saw will get you there; start additive (FM)
- **Additive going too far** — 30 sine waves added together usually sounds worse than three carefully chosen ones

## When to invoke
User asks "subtractive vs additive", "build the sound from scratch", "start with noise and filter", "FM additive", "design synthesis approach".
