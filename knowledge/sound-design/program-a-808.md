---
id: program-a-808
title: Program an 808 bass from scratch
tags: [sound-design, bass, 808, drum, walkthrough, operator]
synonyms: [808, 808-bass, trap-808, tr-808-kick, pitched-kick-bass, sub-808]
intent: shape-sound-design
related: [operator, fm-synthesis-primer, program-a-sub-bass, program-a-kick-from-scratch, noise-and-percussion-synthesis]
spv: []
---

## Target sound (what we're after)
The 808 is both a drum (kick replacement) and a tonal bass (the lowest melodic part). It's a sub-bass sine with a fast initial pitch drop and a long decay, distorted enough to be audible on small speakers but sub-heavy enough to dominate club systems. This sound is the foundation of trap, drill, modern hip-hop, and most pop since 2010. THIS IS WHERE THE WHOLE GENRE LIVES — get the 808 right and your trap track is 60% done.

## Reference tracks
- 808 origin: Marvin Gaye - Sexual Healing (1982) — first hit with TR-808
- Trap: any Metro Boomin, Southside, Mike Will Made-It production
- Drill: Pop Smoke, Headie One — sliding 808s
- Pop: Travis Scott, Drake — pitched 808 melodic basslines

## Step-by-step in Live 12
1. `createMidiTrack('808')`
2. `loadDevice` → **Operator**
3. Algorithm: **Algo 1** (single carrier — A only).
4. Operator A (carrier):
   - Waveform: **Sine**
   - Coarse: 1, Fine: 0
   - Level: 0 dB
5. Operators B, C, D: off.
6. **Pitch envelope (Global)** — this is the 808 secret sauce:
   - Initial: **+24 semitones** (pitch starts two octaves above the target note)
   - Decay: **50 ms** (very fast drop)
   - End: 0
   - This creates the "click" attack — at 50 ms the pitch sweeps from +24 to 0, which the ear perceives as a kick-like transient on top of the sub.
7. Operator A envelope:
   - Attack: 0 ms
   - Decay: **1500 ms** (long sustain — 808s ring)
   - Sustain: 0%
   - Release: 800 ms
8. Filter: LP24, cutoff 8 kHz (slight high-frequency taming so distortion doesn't get harsh).
9. Voices: 1, **Mono**, **Glide on**, **portamento 60 ms** (sliding 808s — drill staple).
10. Add **Saturator** after Operator: Type **Digital Clip** (clip mode), Drive **5 dB**, Output -3 dB. Adds upper harmonics so the 808 is audible on phones/laptops without losing sub.
11. Add **EQ Eight**: HP 12 dB at **30 Hz** (cut subsonic), narrow bell +2 dB at 60 Hz (emphasize fundamental), -2 dB notch at 400 Hz (clean mud).
12. Add **Compressor** (glue): ratio 2:1, threshold -12 dBFS, attack 10 ms, release 100 ms.
13. **Sidechain to kick**: another Compressor with sidechain input from the kick track, ratio 4:1, threshold -20 dBFS, attack 1 ms, release 100 ms. The kick punches through; the 808 ducks. Essential.
14. Add **Utility**: Width 0% (mono).

## Why this works (the synthesis principle)
The pitch envelope is what separates an 808 from a sub bass ([[program-a-sub-bass]]). The 24-semitone drop in 50 ms is too fast for the ear to hear as a pitch — instead, the brain interprets it as a percussive transient (the "click" or "knock" of an 808 attack). Combined with the long 1.5-second decay, you get drum-like attack with bass-like sustain — the perfect fusion that makes 808s work as both kick and bass. The Saturator's digital clip adds odd-order harmonics: these harmonics are what the listener hears on small speakers when the 30-60 Hz fundamental is below the speaker's reproduction range. Without distortion, an 808 is inaudible on a phone; with distortion, it's audible. See [[fm-synthesis-primer]] (we're using Operator without FM, just for the sine quality), [[envelope-fundamentals]] for the pitch envelope theory, and [[noise-and-percussion-synthesis]] for drum-synthesis context.

## Variations
- **Drill 808 (sliding)**: portamento 120 ms — long glides between notes — and slightly longer decay 2 s.
- **Distorted 808 (modern Atlanta trap)**: Saturator drive 10 dB, OR replace with Overdrive device for harsher edge.
- **Short 808 stab**: Decay 400 ms, no portamento — used for syncopated rhythmic 808 patterns.
- **808 with FM bite**: turn on Operator B at ratio 1, level -18 dB, fast decay 30 ms — adds a tiny FM "click" on top of the pitch envelope click. Use sparingly.
- **Detuned 808 (Travis Scott style)**: layer two 808s slightly detuned (±5 cents) in an Instrument Rack — adds shimmer to the sub.

## Related concepts
[[fm-synthesis-primer]], [[envelope-fundamentals]], [[noise-and-percussion-synthesis]], [[operator]], [[program-a-sub-bass]], [[program-a-kick-from-scratch]]
