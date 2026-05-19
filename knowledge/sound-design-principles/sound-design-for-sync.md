---
id: sound-design-for-sync
title: Sound design for sync (designing in relation)
tags: [sound-design, principle, arrangement, context, mixing, sync]
synonyms: [sound design for sync, arrangement aware, design in context, kick interaction, vocal carrier, lead vs pad, designing in relation]
intent: shape-sound-design-principle
related: [narrative-function-of-sound, frequency-real-estate, negative-space-and-restraint]
spv: []
---

## What it means
Sounds don't exist in isolation. A bass designed in solo may be perfect on its own and useless in the mix because it fights the kick. A lead designed against silence may disappear when the vocal enters. Designing FOR the context — knowing what else will be playing — produces sounds that work in the track rather than sounds that work alone.

## The questions to ask before designing

1. **What else is playing simultaneously?** Identify the elements that share the time and frequency space.
2. **Who is the protagonist?** One element should dominate the listener's attention in any given moment. Design everything else to serve that element, not compete with it.
3. **What frequencies are occupied?** Identify the gaps where this new sound can live without clashing.
4. **What dynamic relationship is required?** Should the sound duck when another element plays? Should it punch through? Should it fall in shadow?

## Common sync relationships

### Kick + bass
The kick owns 50-100 Hz at attack moments. The bass owns 60-200 Hz the rest of the time. Strategies:
- **HPF the bass at 80 Hz** so it leaves the sub region for the kick
- **Sidechain the bass to the kick** (4-6 dB GR, fast attack, 80-120 ms release) so the bass ducks during each kick hit
- **Tune the kick to the bass key** so they fuse harmonically rather than fight
- **Design the bass with a slow attack** (10-30 ms attack) so it doesn't compete with the kick's transient

### Vocal + lead synth
Vocal owns 200 Hz-3 kHz. A lead designed in the same range will fight the vocal. Strategies:
- **Cut the lead at the vocal's main range** (around 1-2 kHz) by 3-5 dB
- **Sidechain the lead to the vocal** with EQ duck (a band-specific sidechain) so the lead steps aside ONLY in the vocal's range
- **Design the lead in a different register** (higher or lower than the vocal) — instrumental melodies above the soprano vocal range, basslines below

### Drum kit elements
- Snare + clap — pick one for the backbeat snap; cut the other 4-6 dB at 4-8 kHz
- Hi-hat + cymbal — high-pass the hat above the cymbal's main shimmer range
- Tom + bass — sidechain or tune the toms above the bass register

### Pad + chord stab
A pad and a chord stab playing the same chord overlap heavily. Strategies:
- **Different registers** — pad low, stab high (or vice versa)
- **Different envelopes** — pad sustains while stab is short; the listener perceives them as one chord with multiple voicings
- **Different reverb depths** — pad far (long reverb), stab close (dry); they read as different distances

## Designing the carrier
In many cases one element serves as the "carrier" — the foundational presence the other elements modulate against. The carrier should be designed to be:
- Stable (not heavily modulated)
- Spectrally simple (so other elements have spectral room)
- Constant (present across the section without dropouts)
- Lower in level (so additions ride above it)

The carrier is the bed; everything else is decoration on top.

## How to evoke in Live 12 stock devices

### Tools for sync design
- **Compressor with key input** (sidechain) — primary tool for ducking one signal to another's level
- **EQ Eight with dynamic bands** — not native to EQ Eight; use Compressor with EQ on the key input as a workaround
- **Utility delay** for timing offsets — move an element 5-10 ms earlier or later to remove transient clashes
- **Spectrum analyzer** on the master — see where elements overlap and which bands are crowded

### Sidechain compression recipe
On the bass track: Compressor, key input from kick (set send on kick → bass key input), threshold for 4-6 dB GR, attack 5 ms (fast), release 120 ms (lets the bass come back before the next kick), ratio 4:1, sidechain HPF at 50 Hz (so the kick's sub doesn't trigger ducking on the bass's content above 50 Hz).

### EQ duck recipe (frequency-specific ducking)
Place EQ Eight on the lead, set up a Compressor with side-chain from the vocal placed before the EQ in the chain — manually automate or hand-modulate the lead's EQ Eight band at 2 kHz to dip during vocal phrases; or use a third-party dynamic EQ for automated band-specific ducking.

## Common pitfalls
- **Designing in solo** — sounds that work in isolation but fail in the mix
- **Ignoring transient clashes** — kick attack at frame 1 + snare at frame 1 makes the snare disappear; offset by 2-3 ms
- **No sidechaining on dense low end** — kick + bass + sub all without sidechain creates a wall; sidechain the bass and sub to the kick for definition

## When to invoke
User asks "kick and bass fight", "vocal masked", "sync the sounds", "design for the mix", "sidechain", "lead doesn't sit", "elements compete".
