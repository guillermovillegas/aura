---
id: auto-filter-movement
title: Auto Filter Movement
tags: [effects, filter, modulation, motion, expression]
synonyms: [filter sweep, auto-wah, growl bass, wobble, talky filter, envelope follower, filter mod, sweeping, opening up, closing down]
intent: shape-effect
related: [movement-modulation, phaser-flanger, evolving-textural]
spv: [filtered@motion, swept@motion, wobbly@motion, growly@character]
---

## What producers mean
The filter — and especially the *automated* filter — is the single most expressive tool in electronic music. "Filter sweep" = manual or LFO-driven cutoff movement, usually opening (LP cutoff rising) into a drop or closing (cutoff falling) into a break. "Auto-wah" = envelope-follower-driven filter that opens with input transients, classic on funk guitar and bass. "Growl bass" = fast LFO modulating filter cutoff on a sub or reese to create the dubstep/midrange growl character. Producers also say "the filter's not doing enough" when the resonance is too low for the cutoff sweep to feel musical, or "too peaky" when resonance is too high.

## How to achieve it in Live 12 stock devices
Manual filter sweep into a drop:
1. `loadDevice` **Auto Filter** on the channel, Filter type **Lowpass 12 dB**, Resonance **25–40%**.
2. Automate Frequency over 4–8 bars from **300 Hz → 18 kHz**. Use exponential curve for a musical sweep.
3. Pair with reverb send on the same channel; the opening filter brings the reverb tail forward simultaneously.

Build-up filter close:
1. **Auto Filter** Lowpass, automate Frequency **20 kHz → 200 Hz** across 2 bars. Add resonance bump at the end (45%) for the squeal that telegraphs the drop.

Auto-wah (envelope-follower expression):
1. **Auto Filter**, Filter type **Bandpass** or **Lowpass 24 dB**, Resonance **50%**.
2. Enable **Envelope** section, source = sidechain from the source itself (or external key). Amount **40–60%**, Attack **5 ms**, Release **120 ms**.
3. The filter cutoff now jumps with transients — classic funk guitar wah, percussive synth bass, bouncy pluck.

Growl bass (dubstep/neuro):
1. **Auto Filter**, Filter type **Lowpass 24 dB** or **Notch**, Resonance **40–60%**.
2. `loadDevice` **LFO** mapped to Auto Filter Frequency. LFO Rate synced to **1/8 or 1/16**, Shape **Sine** or **Triangle**, Depth **40–70%**.
3. Layer a second LFO at incommensurate rate (e.g., 1/12) modulating Resonance — creates the chaotic biological growl.
4. Follow with **Saturator** Analog Clip for harmonic teeth.

Tempo-synced wobble (basic dubstep wob):
1. **Auto Filter** Lowpass 24 dB, Resonance 55%.
2. Enable internal **LFO** (Auto Filter has one), Sync on, Rate **1/4**, Amount **70%**, Shape Triangle. Switch to 1/8 or 1/16 for faster wobs.

Vocal filter throw:
1. Send vocal to a return. **Auto Filter** Bandpass with narrow Q on the return. Automate Frequency in a slow upward sweep on a chosen word — sounds like the vocal is rising through a tunnel.

Hidden motion (subtle pad life):
1. **Auto Filter** Lowpass 12 dB, internal LFO Rate **0.15 Hz**, Amount **15%**, Resonance **15%**. Sweeps the pad's brightness very slowly — adds organic feel without being audible as a "filter effect".

Producer phrase → recipe:
- "Filter sweep" → manual Frequency automation, exponential curve.
- "Auto-wah" → envelope follower, fast attack, medium release.
- "Growl bass" → fast LFO + high resonance + saturator after.
- "Wobble" → tempo-synced internal LFO, 1/4 to 1/16.

Aura: `applySpv` "growl bass" loads Auto Filter + dual LFO + Saturator chain; `applySpv` "filter sweep" sets up the automation lane from 300 Hz to ceiling.

## When to use
Synth basses (growl, wobble, motion), pads (slow breathing), drum bus (subtle build animation), full mix bus before drops (the "everything fades behind a filter" trick), vocal FX sends for creative throws.

## When NOT to use
Lead vocals where intelligibility matters (filter swallows consonants). Acoustic instruments where natural tone is the goal. Avoid high resonance on sub bass — the resonant peak can blow speakers and obscure the fundamental. Don't stack Auto Filter on a track that already has Pedal/Roar — the multiple non-linear stages turn into mud fast.
