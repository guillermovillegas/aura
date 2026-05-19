---
id: eq-band-solo-listening
title: Solo a narrow EQ band to identify frequencies
tags: [technique, mixing, eq, ear-training]
synonyms: [solo band, isolate frequency, EQ solo, listen in a band, narrow band solo, what is at 500 Hz]
intent: shape-mixing
related: [eq-by-cutting-first, ear-training-no-visualizer-eq, frequency-carving]
spv: []
source_channel: "In The Mix"
source_video_url: "https://www.youtube.com/watch?v=03S8c-VDiVY"
source_video_title: "How To Hear EQ - Mixing Tutorial"
---

## What this teaches
Most EQs let you temporarily solo a single narrow band, hearing only the slice of frequencies inside that bell. Walking a soloed band up and down the spectrum tells you what frequency contains the kick punch, where the snare crack lives, where the cymbal sizzle starts, and which band carries the vocal sibilance — far more precisely than any spectrum analyzer label.

## Why it matters
"Boost around 3 kHz" is folk advice; the actual frequency where the snare crack lives in *this* mix might be 4.5 kHz. Banding lets you commit to a real measurement before placing a real EQ move.

## How to do it in Live 12 stock devices
1. Live's **EQ Eight** does not have a single-band solo gesture as cleanly as some third-party EQs. The closest stock approach: set one band to a steep bandpass-style filter and turn off all other bands.
2. Practical recipe — insert EQ Eight, disable all bands, then enable two filters on a single band: **High-Cut 24** at the high end of the target band and **Low-Cut 24** at the low end. The remaining slice plays through.
3. Alternative: insert **Auto Filter** in band-pass mode with high resonance and narrow Q. Sweep its cutoff to walk the soloed band across the spectrum.
4. For repeated work, save the chain as a preset called "band-solo-tool".
5. Sweep slowly while playing the mix. When the soloed band reveals the element you care about, note the frequency. That is where to place your real, gentle EQ move on a copy of the EQ.
6. Bypass or remove the band-solo tool before bouncing.

## When to use
- Finding where a specific transient lives (kick click, snare crack, hat sizzle) before boosting or carving.
- Diagnosing which frequency a build-up of two sources collides at.
- A/B teaching ear-training: solo a band, name what you hear, then unmute and check.

## Pitfalls
- Mistaking the resonant peak of a high-Q solo tool for "the sound of the band" — extreme resonance colors what you hear. Use moderate Q on the solo move.
- Forgetting to disable the band-solo tool on render.
- Soloing too narrow a band — you lose context. Start with a 2-octave window and tighten.

## Source
In The Mix — How To Hear EQ. https://www.youtube.com/watch?v=03S8c-VDiVY
