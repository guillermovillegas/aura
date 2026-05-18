---
id: tuning-system-builder
title: Tuning System Builder (Live 12 microtuning)
tags: [instrument, tuning, microtonal, just-intonation, mts-esp]
synonyms: [tuning system, tuning system builder, microtuning, just intonation, mts-esp, scala, microtonal, alternate tuning]
intent: shape-instrument
related: [instrument-rack, meld, tension, theory]
spv: []
---

## What it is
Tuning System Builder is the Live 12 system that lets any instrument play in non-standard tunings: just intonation, historical temperaments, equal divisions of the octave other than 12, or fully custom scales. Live 12 instruments are MTS-ESP-aware, so a tuning loaded at the project level applies globally. Scala (.scl) and MTS-ESP files can be imported.

## When to reach for it
- Just-intonation experiments — chords ring without the small detune 12-TET introduces
- World-music tunings (gamelan, maqam, raga) on pitched instruments
- Microtonal composition (19-TET, 24-TET, 31-TET)
- Cinematic and ambient work where slightly-off tunings create unease
- Educational/reference work to compare temperaments

## Key parameters that matter
- Active tuning (drop-down at project level)
- Reference pitch (e.g. A4 = 440 Hz, change for historical tunings)
- Scale degrees and ratios in the builder
- Per-instrument tuning override (some instruments can ignore the global tuning)

## Live 12 starting points
- Just Intonation in C: load the built-in JI preset, set reference A=440, test on Drift or Tension to hear the consonance
- 19-TET: import a 19-TET .scl from the library, use Meld or Wavetable to compose
- Gamelan Pelog: import the Pelog scale, layer Collision (mallets) for authentic timbre

## Pitfalls
- Not every third-party plugin respects MTS-ESP; stock Live 12 instruments do, most external VSTs do not
- Drum Racks and percussive samples ignore tuning by design
- Switching tuning mid-song shifts every pitched note — automate carefully
- Bass-range microtonal intervals can sound out-of-tune rather than expressive; test in the register where the colour reads

## Related instruments
- All Live 12 stock instruments respect Tuning System Builder
- Pair with Instrument Rack to A/B 12-TET vs alternate tuning on the same MIDI
