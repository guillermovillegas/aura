---
id: operator-modulator-envelopes
title: Per-operator envelopes shape FM timbre across time
tags: [sound-design, operator, fm, envelope, synthesis]
synonyms: [operator envelope, modulator decay, fm timbre over time, fm attack shape, evolving fm timbre]
intent: shape-sound-design
related: [operator-fm-fixed-vs-ratio, program-a-fm-bell, design-fm-bell]
spv: []
source_channel: "SadowickProduction"
source_video_url: "https://www.youtube.com/watch?v=uu_fDZcfg3s"
source_video_title: "Ableton Live Ultimate Course 25 - Operator"
---

## What this teaches
Each Operator oscillator has its own ADSR envelope. When the oscillator is a modulator, the envelope controls the modulation amount over time — so a modulator with a short decay produces FM brightness only at the attack, fading to a near-sine carrier sustain. This is how to build patches that "open" or "close" timbrally without filter automation.

## Why it matters
Most subtractive synths shape timbre with one filter envelope. Operator gives you four independent envelopes, each shaping the harmonic spectrum at its own moment. A bell that's bright on attack and warm on sustain is built by setting the modulator's decay short while the carrier's amplitude sustains. The same idea drives e-piano timbres, plucked attacks, and brass-style swells.

## How to do it in Live 12 stock devices
1. In Operator, route modulator B into carrier A (default routing).
2. On oscillator A (carrier), set a long sustain — e.g. Attack 5 ms, Decay 200 ms, Sustain 1.0, Release 500 ms. This is the patch's amplitude envelope.
3. On oscillator B (modulator), set Attack 1 ms, Decay 80 ms, Sustain 0.0, Release 80 ms. The modulator pulses only at the attack.
4. Set B's level (modulation index) to ~40-60%. Play a note — the patch starts bright and decays to a clean sine.
5. For an "opening" timbre (the reverse), set B's envelope as Attack 200 ms, Decay 0, Sustain 1.0. Now the patch starts pure and gets brighter as the note holds.
6. Both envelopes can be looped (the small loop icon on the envelope) for cyclical timbral motion — useful for evolving pad textures.
7. Try modulator B with two stacked envelopes: a fast pluck-decay layered with a slower swell via a third oscillator modulating B, producing complex timbral motion.

## When to use
- FM bells, e-pianos, marimbas — short modulator decay for the bright tine attack.
- Brass-style FM swells — slow modulator attack for the "opening" timbre.
- Evolving pads — long, slow modulator envelopes for timbral drift.

## Pitfalls
- Setting the modulator sustain at 1.0 with a high level removes the temporal interest — the FM just hums constantly.
- Modulator release shorter than carrier release causes a thin, weak tail. Match release lengths or extend the modulator's.
- Treating the modulator envelope like the amp envelope — only the *carrier's* amp envelope controls audible level. Modulator envelopes shape timbre.

## Source
Sadowick Production — Operator tutorial. https://www.youtube.com/watch?v=uu_fDZcfg3s
