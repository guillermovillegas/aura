---
id: phonk
title: Phonk
tags: [genre, hip-hop, memphis, electronic, drift]
synonyms: [phonk, drift phonk, memphis phonk, brazilian phonk, cowbell phonk]
intent: shape-genre
related: [trap, hip-hop-modern, hyperpop]
spv: []
---

## What producers mean
Two waves. CLASSIC (Memphis-rooted, 2010s SoundCloud): lo-fi, slowed/chopped, Three 6 Mafia samples, hissy tape feel, cowbells, demonic vocal pitches — DJ Smokey, Soudiere, SpaceGhostPurrp lineage. MODERN ("drift phonk", late 2010s onward, big in Russia/Brazil): high-energy, distorted 808 cowbell loops, aggressive, made for car-drift videos on TikTok — Kordhell, DVRST, Pharmacist, Phonk Killer, MoneyTouch. The cowbell is non-negotiable in both.

## Tempo & feel
- 140 BPM (classic) / 130-160 BPM (drift, often 150)
- 4/4 with half-time trap-style drums (kick on 1, snare on 3 at drop)
- Straight, aggressive
- Dark, distorted, hypnotic

## Defining sonic elements
- Cowbell loop: the signature element — a tuned cowbell sample played in a syncopated 16th-note rhythm, distorted and looped. THIS makes it phonk.
- 808 sub: heavy, distorted, often saturated to crackling
- Kick: dry, mid-forward, layered with 808
- Snare: snappy, often a vinyl/lo-fi snare with tape hiss
- Hi-hats: 16th-note rolls with triplet runs (trap-style)
- Vocal samples: pitched-down rap vocals, demonic "screwed" feel (classic) or chant samples (drift)
- Atmosphere: vinyl crackle, tape hiss, sirens, engine revs (drift)

## How to evoke it with Live 12 stock devices
- Tempo: setTempo 150
- Cowbell loop: findSample "cowbell" or load Drum Rack cowbell sample on G2. Sequence syncopated 16ths (e.g., 1, 1.5, 2.25, 3, 3.5, 4.5). Apply Saturator drive 12, EQ Eight LP at 4 kHz, Vinyl Distortion. The cowbell should sit FORWARD in the mix.
- 808: Operator pure sine on bass track, MIDI on kicks with glide. Apply Saturator drive 20 + EQ Eight notch low-mids for the distorted crackle.
- Kick: Drum Rack on C1, beats 1 and 3. Apply `punchy@drums`.
- Snare: Drum Rack snare on D1, beat 3. Vinyl Distortion + Hybrid Reverb plate 0.6s.
- Hats: closed hat F#1 16ths with 1/32 rolls every 2 bars.
- Vocals: Simpler with rap vocal chop, Pitch -5 semitones, Stretch on for screwed feel.
- Atmosphere: Vinyl Distortion across mix bus for tape hiss. Engine rev sample (findSample "engine rev") at drops for drift phonk.

## When to use
User says "phonk", "drift phonk", "memphis phonk", "cowbell loop", "Kordhell", "drift", "screwed", "Three 6".

## When NOT to use
If they say "trap" without phonk markers — different feel (use trap.md). If "hyperpop" — different aesthetic entirely.
