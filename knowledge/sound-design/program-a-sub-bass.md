---
id: program-a-sub-bass
title: Program a sub bass from scratch
tags: [sound-design, bass, sub, walkthrough, operator]
synonyms: [sub-bass, sub, low-end, 808-sub, sine-bass, fundamental-bass]
intent: shape-sound-design
related: [operator, design-sub-bass, fm-synthesis-primer, oscillator-fundamentals, program-a-808]
spv: []
---

## Target sound (what we're after)
A clean, mono, mostly-fundamental sub bass — a pure or near-pure sine wave between 40 and 80 Hz with a tight envelope, no upper formants, no stereo width. Not an 808 (those have audible click and pitch envelope), not a Reese (those have detune motion). Just a sub: felt more than heard, fills the lowest register, glues the kick to the song.

## Reference tracks
- Trap and modern hip-hop sub patterns (any Metro Boomin production)
- Future-bass drop subs (Flume, San Holo)
- Deep house and tech house under-octaves (any Solid Grooves release)
- The sustained low octave under a melodic synth bass in pop

## Step-by-step in Live 12
1. `createMidiTrack('Sub Bass')`
2. `loadDevice` → **Operator**
3. Set algorithm to **Algo 1** (single carrier visible at top: A only matters).
4. Operator A (carrier):
   - Waveform: Sine
   - Coarse: 1
   - Fine: 0
   - Level: 0 dB
5. Operators B, C, D: levels at -inf (off). Confirm only A produces sound.
6. Operator A envelope:
   - Attack: 5 ms (not 0 — avoid clicks)
   - Decay: 0 ms
   - Sustain: 100%
   - Release: 80 ms (short — prevents bleed into the next note)
7. Global Pitch envelope: off (no pitch envelope — that's an 808's territory).
8. Filter: off or LP24 at 20 kHz (let through everything; there's nothing above the sine to filter).
9. Voices: 1, **Mono** (Glide on, 30 ms portamento for slides between notes).
10. Add **Utility** after Operator: Width 0% (force mono — sub must be mono).
11. Add **EQ Eight** after Utility: HP 12 dB at 30 Hz (cut subsonic content that wastes headroom; club PA can't reproduce it).
12. Optional: **Compressor** after EQ, ratio 2:1, threshold -18 dBFS, fast attack 5 ms, release 80 ms — glues the sub.
13. Optional sidechain: **Compressor** with sidechain input from the kick track, ratio 4:1, threshold -24 dBFS, attack 1 ms, release 120 ms — ducks the sub under the kick for clarity.

## Why this works (the synthesis principle)
A pure sine has only the fundamental frequency — no harmonics, no formants. That's exactly what a sub bass should be: energy concentrated at the note's pitch, no upper-register content fighting other parts of the mix. The slight 5 ms attack avoids the digital click that pure 0 ms attack causes when the sine waveform starts mid-cycle. The 80 ms release prevents the sub from blurring into the next note (long releases on sub bass cause muddy low-end on busy basslines). Mono is non-negotiable: stereo low-frequency content phase-cancels on mono playback (clubs, phone speakers) and consumes more headroom than mono. See [[fm-synthesis-primer]] for why Operator is the right tool even though we're using only one operator (no FM occurring): it's the cleanest sine source in Live with the tightest envelopes.

## Variations
- **Sub with slight harmonic**: raise Operator B (modulator) level to -24 dB at ratio 1 — adds the first overtone subtly without losing sub character. Useful for sub heard on smaller speakers.
- **Sub with octave doubling**: layer the same Operator an octave higher at -12 dB in an Instrument Rack — gives presence on laptop speakers while preserving the sub.
- **Pluck sub**: Release 200 ms, Decay 400 ms, Sustain 40% — closer to a tonal bass than pure sub.
- **Sidechained sub for house/tech house**: more aggressive sidechain (ratio 8:1, attack 0.1 ms) for audible pumping that becomes part of the groove.

## Related concepts
[[fm-synthesis-primer]], [[oscillator-fundamentals]], [[operator]], [[design-sub-bass]], [[program-a-808]]
