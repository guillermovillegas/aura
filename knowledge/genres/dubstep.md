---
id: dubstep
title: Dubstep
tags: [genre, bass, electronic, dance, uk]
synonyms: [dubstep, brostep, riddim, bass music, wobble, drop bass]
intent: shape-genre
related: [drum-and-bass, trap, uk-garage]
spv: []
---

## What producers mean
Two distinct lineages share the name. CLASSIC (Croydon, 2003-08): atmospheric, dub-rooted, half-time at 140 BPM, sub-heavy, sparse — Burial, Mala, Skream, Coki, Digital Mystikz. MODERN ("brostep" / "riddim"): aggressive growl/wobble basses, full-spectrum sound design, FX-heavy drops — Skrillex, Excision, Rusko (early), Virtual Riot. Both share the half-time 140 BPM skeleton and the kick-on-1, snare-on-3 feel.

## Tempo & feel
- 140 BPM, half-time feel (drums move at 70 BPM, the grid is 140)
- 4/4 with kick on beat 1 and snare on beat 3 — sparse, weighty
- No swing — straight, heavy
- Sub-bass-driven; the bass is the lead instrument

## Defining sonic elements
- Kick: punchy, mid-heavy, often layered
- Snare: big, snappy, on beat 3
- Hats: 8ths or 16ths, often offset with off-grid skips
- Sub bass: deep sine sub, often slides — the foundation
- Wobble/growl bass: LFO-modulated bass timbre, the signature of modern dubstep. Classic dubstep uses subtler resonant filter sweeps.
- Atmosphere: in classic — vinyl crackle, rain, distant pads, reverbed stabs
- FX: risers, impacts, vocal stabs at drops

## How to evoke it with Live 12 stock devices
- Tempo: setTempo 140
- Kick: Drum Rack with layered acoustic + 808 kick on C1, MIDI on beat 1 only. Apply `punchy@drums`.
- Snare: Drum Rack big snare on D1, MIDI on beat 3. Reverb send 20% wet (Hybrid Reverb plate 2.2s).
- Hats: closed hat F#1 on 16ths with occasional 8th-note gaps.
- Sub bass: Operator pure sine, plays slow 1/2 note slides. EQ Eight HP at 30 Hz to keep sub clean.
- Wobble bass: Wavetable with a wide saw/square wavetable, LFO assigned to filter cutoff with rate 1/4 or 1/8, depth high. For variation, automate LFO rate per bar. Add Saturator drive 12, EQ Eight notch the mids.
- Drop FX: white noise riser via Noise + Auto Filter envelope sweep, impact sample at the drop, vocal stab through Hybrid Reverb hall 3s.
- Mix: Glue Compressor on master, 2 dB GR. For classic feel: add Vinyl Distortion + low-pass everything except the bass.

## When to use
User says "dubstep", "wobble", "Skrillex", "Excision", "riddim", "brostep", "Burial", "Croydon dubstep".

## When NOT to use
If they say "drum and bass" — different tempo (170+) and not half-time (use drum-and-bass.md). If "trap" — slower (140 trap is similar BPM but trap has triplet hats and 808 melodies).
