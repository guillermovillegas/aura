---
id: orchestral-humanization
title: Orchestral humanization (MIDI realism)
tags: [orchestral, humanization, midi, cc1, cc11, velocity, timing]
synonyms: [humanize MIDI, velocity randomization, CC1, CC11, expression, modulation, timing offset, round robin]
intent: shape-orchestral-production
related: [mockup-and-realism, orchestral-in-live-12, sample-libraries-orchestra]
spv: []
---

## The problem
Step-entered or quantized MIDI played through any orchestral sample library sounds robotic. The notes start at exactly the same moment, sustain at exactly the same level, and end at exactly the same release. No real ensemble plays like that. Humanization is the deliberate introduction of variation to recover ensemble feel.

## The five variables to humanize
1. **Velocity** — short articulations respond to velocity for their dynamic and timbre; vary +/- 8 to 14 across a phrase
2. **CC1 (modulation, dynamics)** — sustained articulations respond to CC1 for dynamic layer; draw a curve for every sustain note longer than a half-note
3. **CC11 (expression, volume-style)** — independent volume shaping within a phrase without changing timbre; use for accents and swells
4. **Timing** — note start offsets +/- 5 to 20 ms; the back of the section plays slightly late
5. **Note length** — sustains don't end exactly on the bar line; vary release positions by +/- 30 ms

## CC1 patterns to draw
- **Forte-piano (fp)** — peak at the attack, drop immediately, slow rise to phrase end
- **Sforzando (sfz)** — sharp peak at attack, quick decay to medium level
- **Crescendo** — linear or curved rise across multiple bars
- **Decrescendo** — linear or curved fall
- **Phrase shape** — a gentle arc that rises into the phrase peak (typically a strong-beat note 2-3 notes from the end) and falls into the cadence

## Timing per section
- **Front of section** (Violin 1, principal flute, lead trumpet) — slightly ahead of the click, +/- 4 ms
- **Middle of section** — on the click, +/- 8 ms variation
- **Back of section** (basses, low brass, contras) — slightly behind, +5 to +20 ms

Apply by adding a fixed delay (via Utility's Delay parameter or clip start offset) to bass and low-brass tracks of +10 ms.

## Note start staggering for chord attacks
A chord played on a piano starts in one block. A chord played by a string section staggers across 15-30 ms because each player attacks slightly differently. Stagger chord MIDI by 5-15 ms across the notes — top voice earliest, bass last, or random distribution.

## Round robins
Most modern libraries cycle between multiple recorded takes per note so consecutive notes sound different. Make sure round robins are enabled in your library settings. If a library has no round robins (older libraries, free libraries), vary velocity slightly so different velocity layers fire — that produces some timbral variation even without true round-robin sampling.

## How to evoke in Live 12 stock devices
- **Velocity randomization** — Velocity Modulator on the track input, Random amount 8-12
- **Note Length / Random** — Live 12's per-note Note Modifiers let you randomize per-note Velocity, Length, and Probability without quantize-destruction
- **Per-note CC1 curves** — open the clip envelopes, select CC1, draw shapes per note or per phrase
- **Timing offset for sections** — Utility on the bass track with Delay 8-12 ms; or shift the clip start by -8 to -15 ticks for "back of section" feel
- **Stagger chord attacks** — select the top note of a chord, move 3 ticks earlier; bottom note 3 ticks later; middle note 1 tick later

## Common pitfalls
- Over-humanizing — too much velocity variation makes a section sound unsteady, not human; aim for "credible imperfection"
- Drawing identical CC1 curves on every note — defeat the purpose; vary the shape per phrase
- Forgetting that articulation choice matters more than humanization — a well-chosen short articulation will sound more real than a perfectly humanized wrong articulation; see [[mockup-and-realism]]

## When to invoke
User asks for "humanize", "make MIDI realistic", "CC1", "expression", "modulation curves", "velocity randomization", "timing offset", "stagger".
