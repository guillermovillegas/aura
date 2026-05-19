---
id: envelope-fundamentals
title: Envelope fundamentals
tags: [synthesis, theory, envelope, adsr, primer]
synonyms: [envelope, adsr, ahdsr, attack, decay, sustain, release, multi-stage, hold]
intent: shape-synthesis
related: [filter-fundamentals, lfo-and-modulation-fundamentals, subtractive-synthesis-primer]
spv: []
---

## Concept
An envelope is a time-varying control signal that shapes some parameter (most often amplitude or filter cutoff) over the duration of a note. The classic envelope shape is **ADSR**: Attack (time to ramp from 0 to peak), Decay (time from peak to sustain level), Sustain (held level while the note is held), Release (time to fall back to 0 after the note is released). AHDSR adds a Hold stage between attack and decay.

## Why it matters
Envelopes are how a synth knows the difference between a pluck and a pad. Identical oscillators with different envelopes can sound like a piano, a violin, an organ, or a marimba. Velocity-sensitive envelopes — where attack time or peak level scales with how hard you play — are what make synth patches feel expressive instead of static. After the oscillator and the filter, the envelope is the third leg of the subtractive triangle.

## How it sounds
- **Fast attack, fast decay, no sustain**: percussive — pluck, mallet, pizz.
- **Fast attack, slow decay, no sustain**: bell, marimba, decaying piano.
- **Fast attack, full sustain**: organ, sustained brass — note holds until released.
- **Slow attack, full sustain, slow release**: pad — fades in, lingers after release.
- **Fast attack, decay to mid sustain, slow release**: piano-like with body resonance.
- **Multi-stage** envelopes can trace any shape — DX-7's 4-rate/4-level envelopes can do "attack, brief peak, dip, swell, sustain, fade" all in one note.

## How to do it in Live 12
- **Drift, Analog, Wavetable, Operator** all have at least amp + filter envelopes per voice. Wavetable has 3 envelopes (Amp + Env2 + Env3) freely routable. Operator has a per-operator 4-stage envelope plus an extra global envelope.
- **Envelope Follower** (Max for Live): turns an audio signal into a control envelope. Useful for sidechain-like duck effects, follower-driven filter modulation.
- **Shaper** (Max for Live device or just custom MIDI automation) for arbitrary envelope shapes.
- Velocity routing: in most Live synths, you can map velocity to Amp envelope peak or to filter envelope amount via the device's velocity sensitivity controls.

## Common producer recipes
- **Pluck envelope**: Attack 0 ms, Decay 200 ms, Sustain 0%, Release 200 ms. Apply to both amp and filter envelope (filter envelope opens, then closes with the note).
- **Pad envelope**: Attack 800 ms, Decay 0 ms, Sustain 100%, Release 2.5 s. Slow swell in, long tail out.
- **Stab envelope**: Attack 0 ms, Decay 100 ms, Sustain 0%, Release 100 ms — short and gone.
- **Piano-like envelope**: Attack 0 ms, Decay 1.5 s, Sustain 20%, Release 800 ms. Initial body, fading to a sustained shimmer.
- **Velocity → filter envelope amount 100%**: harder hits open the filter more — the standard "expressive lead" mapping.

## Related concepts
[[filter-fundamentals]], [[lfo-and-modulation-fundamentals]], [[oscillator-fundamentals]]
