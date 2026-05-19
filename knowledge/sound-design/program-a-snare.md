---
id: program-a-snare
title: Program a snare from scratch
tags: [sound-design, drum, snare, walkthrough, drum-synths, operator]
synonyms: [snare, snare-drum, clap-snare, 909-snare, 808-snare, synthesized-snare]
intent: shape-sound-design
related: [drum-synths, operator, noise-and-percussion-synthesis, program-a-kick-from-scratch]
spv: []
---

## Target sound (what we're after)
A synthesized snare: a **tonal body** (a sine or short triangular tone at ~200 Hz with a small pitch drop) + a **noise layer** (filtered band-passed noise around 3-5 kHz that simulates the snare wires). Body provides the pitched "thump"; noise provides the characteristic "crack" and "tssss". Different ratios of body-to-noise produce different snare flavors — 909-style is body-heavy, modern trap snares often noise-heavy.

## Reference tracks
- 909 snare: any house/techno from the late 80s onward
- Trap snare: any Atlanta trap — sharp, noise-forward
- Drum and bass snare: tight, often layered with claps
- Pop snare: combination of synthesized + sampled, usually compressed and reverb-tailed

## Step-by-step in Live 12
Two paths — Path A (Drum Synth Snare) and Path B (Operator + noise manual).

### Path A: Drum Synth Snare (recommended)
1. Inside a Drum Rack, load **Drum Synths → Snare** on a pad (e.g., D1).
2. Settings:
   - Body: 200 Hz fundamental (adjust to taste — higher for tighter)
   - Body Decay: 150 ms
   - Noise level: 50% (balance with body)
   - Noise Decay: 250 ms (slightly longer noise tail than body for the "tail" character)
   - Noise filter: BP around 4 kHz
3. Add **EQ Eight** on the snare chain: HP 12 dB at 150 Hz (clean up sub bleed), bell +2 dB at 200 Hz (body), bell +3 dB at 4 kHz (crack), narrow notch -2 dB at 800 Hz if boxy.
4. Add **Compressor**: ratio 4:1, threshold -14 dBFS, attack 5 ms, release 80 ms, makeup 2 dB.
5. Optional **Hybrid Reverb** send: Room, decay 600 ms, dry/wet 12% (snare tail).

### Path B: Operator + noise (manual two-layer)
1. Create Drum Rack. Add chains "Snare Body" and "Snare Noise".
2. **Snare Body chain**: load Operator.
   - Algo 1, A sine carrier, Coarse 1, level 0.
   - Pitch envelope: initial **+8 semi**, decay **25 ms** to 0 (subtle pitch drop on attack).
   - Tune A to ~200 Hz (about G3 or by Coarse + Fine).
   - Amp envelope: Attack 0, Decay **120 ms**, Sustain 0, Release 80 ms.
3. **Snare Noise chain**: load Drum Synth Hi-hat (use as filtered noise source) or another Operator with noise generator.
   - Use Operator's noise: A waveform Noise, no FM modulators.
   - Amp envelope: Attack 0, Decay **180 ms**, Sustain 0, Release 80 ms.
   - Filter: BP around 4 kHz, resonance 15%.
4. Balance chains: Body 0 dB, Noise -3 dB (adjust to taste).
5. After the Drum Rack: EQ Eight, Compressor, optional Reverb send as Path A.

## Why this works (the synthesis principle)
A real snare drum has two acoustic elements: the head (tonal — produces the pitched "thump" component) and the snare wires stretched across the bottom head (noise — produces the "tssss" rattle). Synthesizing a snare requires modeling both. The body uses a sine with a small pitch envelope, same principle as the kick (see [[program-a-kick-from-scratch]]) but tuned higher and with a shorter decay. The noise layer is band-passed to focus the noise energy in the 2-6 kHz range, where the ear is most sensitive to "crack". The slight asymmetry of decays (body decays slightly faster than noise) gives the snare a tail that sounds natural rather than synthetic. See [[noise-and-percussion-synthesis]] for full drum-synthesis context.

## Variations
- **Trap snare (noise-heavy)**: increase noise level to 70%, lower body level. Add a small clap layer (band-passed noise, four short pulses 8 ms apart) for thickness.
- **House / techno snare (body-balanced)**: 50/50 body and noise, slightly longer decay 300 ms.
- **Drum and bass snare**: shorter decays (body 80 ms, noise 120 ms), more compression, higher band-pass center (5 kHz).
- **Lo-fi snare**: add Vinyl Distortion or Redux after — adds the desired degradation.
- **Snare with rimshot character**: add a third short Operator chain — sine at 800 Hz with decay 30 ms, level -10 dB — for the click of stick on rim.

## Related concepts
[[noise-and-percussion-synthesis]], [[envelope-fundamentals]], [[drum-synths]], [[program-a-kick-from-scratch]]
