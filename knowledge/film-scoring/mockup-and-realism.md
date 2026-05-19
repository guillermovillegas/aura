---
id: mockup-and-realism
title: Mockup and realism (sample-library performance)
tags: [film-scoring, technique, samples, midi-performance, articulation]
synonyms: [mockup, realistic mockup, sample library, articulation, key switch, CC1, CC11, expression, virtual orchestra]
intent: shape-scoring-technique
related: [orchestral-humanization, sample-libraries-orchestra, orchestral-in-live-12, voicing-and-doubling]
spv: []
---

## What it is
The craft of making sampled orchestral instruments sound like real performers. A flat MIDI note played into a string library sounds obviously fake; the same notes with proper articulation choice, CC1/CC11 shaping, velocity curve, and timing humanization can pass as a recorded performance — at least until A/B'd against the real thing in a great hall.

## The four pillars
1. **Articulation choice** — sustain vs staccato vs spiccato vs legato vs marcato. Real performers change technique constantly within a phrase; your MIDI must do the same. Most libraries provide key switches (a low MIDI note that selects articulation) so you switch within one MIDI clip.
2. **CC1 dynamics (modulation)** — the modulation wheel controls dynamic layer (pp → ff) in most modern libraries. Drawing a CC1 curve gives every note shape — crescendo into a phrase peak, decrescendo on phrase ends. Without CC1 motion, sustain notes sound dead.
3. **CC11 expression** — a volume-like controller used INSIDE a phrase. CC1 selects the dynamic layer (and thus timbre); CC11 shapes the volume independently. Use CC11 for accents, swells, fades that should not change the timbre.
4. **Velocity vs CC1 nuance** — short articulations (staccato, spiccato) respond to velocity. Long sustains respond mostly to CC1. Set the right one for the right note.

## Timing humanization
- Real ensembles do not play perfectly on the grid. Offset notes -10 to +20 ms relative to the click; the back of the section (basses, second violins) tends to play slightly late
- For chord attacks, stagger note starts by 5-15 ms — even small spreads avoid the unnatural "all-at-once" sound of quantized MIDI
- For fast passages (16th notes), keep timing tighter but vary attack micro-timing with the Live 12 Note Length / Random per-note modifiers

## Round robins
Real performers do not produce identical samples on consecutive notes. Round-robin sampling cycles between multiple recorded takes. Most libraries handle this automatically; if not, use Live's Random Note Length or program a small velocity variation +/- 6 to trigger different sample layers.

## Common mockup failures
- Using one articulation for everything — flat phrase character
- No CC1 — sustains feel static
- All notes on the grid — sounds like a keyboard, not a section
- Volume balanced for laptop speakers — pulls violins forward, hides cellos; mix on monitors
- Too much reverb early — masks the dry articulation; add reverb LATER in the chain

## How to evoke in Live 12 stock devices
- Draw CC1 envelopes in clip view for every sustain note longer than a half note
- Use Note Modulators (Live 12) on a MIDI clip for per-note CC1 ramp shape (e.g. forte-piano: high → low → high)
- Velocity Modulator with Random amount 6-12 on Drum Rack pads for percussion humanization
- For chord stagger, use Note Length Modulator with a Random offset of +/- 8 ticks
- Articulation switching: place key switch notes (typically C-1 to G0) earlier in the bar than the audible note they govern, so the patch is ready

## When to invoke
User asks for "mockup", "make it sound real", "realistic strings", "articulation", "key switch", "CC1", "expression", "humanize MIDI".
