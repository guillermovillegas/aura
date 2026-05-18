---
id: baile-funk
title: Baile funk (Brazilian funk)
tags: [genre, brazilian, club, electronic, dance]
synonyms: [baile funk, funk carioca, brazilian funk, funk brasileiro, funk paulista, BR funk]
intent: shape-genre
related: [reggaeton, jersey-club, hip-hop-modern]
spv: []
---

## What producers mean
Brazilian club/street music from Rio de Janeiro's favela parties (bailes), now globally dominant via Anitta, MC Bin Laden, Ludmilla. Built on the "tamborzão" rhythm — a syncopated tom/timbale loop derived from the Miami "Volt mix" of "808 Boom Boom". Chant-heavy, aggressive, fast, made for sweat-soaked dance floors. Producers: DJ Marlboro, Kondzilla, DJ Polyvox.

## Tempo & feel
- 130 BPM (classic) up to 150 BPM (modern "funk paulista" / "bruxaria")
- 4/4 but the tamborzão pattern is the rhythmic skeleton, not the kick
- Straight, urgent, no swing
- Loud, aggressive, percussive

## Defining sonic elements
- Tamborzão: the signature tom/timbale loop — a syncopated pattern played on low/mid toms with a thwack/slap. Goes "boom-tek-boom-boom-tek" style.
- Atabaque/timbau: hand-drum percussion, fills and rolls
- Whistle (apito): the referee-style whistle is a culture-coded one-shot
- Vocal chants: call-and-response MC chants, often pitched/aggressive, in Portuguese
- Bass: simple sub following the tamborzão's downbeats
- Synths: sparse in classic, more present in modern "funk automotivo" (heavily distorted basslines)

## How to evoke it with Live 12 stock devices
- Tempo: setTempo 130 (or 150 for modern bruxaria)
- Tamborzão: Drum Rack with low tom and high tom on D1/F1. MIDI pattern: tom1 on 1, tom2 on 1.75 + 2.5, tom1 on 3, tom2 on 3.5 + 3.75. Apply `punchy@drums`. Saturator drive 5 dB.
- Atabaque: findSample "atabaque" or "conga slap"; layer with the tamborzão on E1.
- Whistle: load whistle one-shot on G2, trigger at transitions.
- Vocal chants: Simpler with MC vocal stab pitched -2 semitones for aggression, looped over the groove.
- Bass: Operator sine, follows tamborzão downbeats only. Sidechain Compressor 8 dB GR. For modern bruxaria: heavy Saturator (drive 20) + Auto Filter LP resonance high.
- Mix: aggressive — Glue Compressor on master, 4 dB GR, ratio 4:1.

## When to use
User says "baile funk", "brazilian funk", "tamborzão", "Anitta", "Kondzilla", "bruxaria", "funk paulista".

## When NOT to use
If they say "Fela" / "Afrobeat" — different genre family. If "reggaeton" — use reggaeton.md (slower, dembow, not tamborzão).
