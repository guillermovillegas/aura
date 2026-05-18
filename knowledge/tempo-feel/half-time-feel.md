---
id: half-time-feel
title: Half-Time Feel
tags: [tempo-feel, groove, drums]
synonyms: [half-time, half time, halftime, trap feel, slow it without changing tempo, make it heavy, make it lean, drag the drums, big drums, slow drums same tempo]
intent: shape-arrangement
related: [tempo-direction, double-time-feel, tempo-genre-targets, swing-groove]
spv: [half-time@feel, trap@feel, heavy@drums]
---

## What producers mean
Half-time means the drums *feel* half as fast while the BPM stays the same. The kick stays on beat 1 but the snare/clap moves from beat 2 and 4 to beat 3 only (in 4/4). This is the defining drum feel of trap, dubstep, and a lot of modern hip-hop. Producers asking to "make it heavier", "make it lean", or "give it that trap thing" without mentioning BPM almost always mean half-time.

## How to achieve it in Live 12 stock devices
- Do NOT call `setTempo`. The project BPM is unchanged.
- Rewrite the drum MIDI clip on the kick/snare track: keep kicks where they are or move to beats 1 and 3, move snare/clap hits from beats 2 and 4 to beat 3 only.
- Keep hi-hats at their original rate (8ths or 16ths) — the contrast between fast hats and slow snare is the half-time signature.
- Optionally drop the snare an octave or layer with a deeper clap (Drum Rack -> swap sample) to reinforce the heaviness.
- Live's MIDI clip editor with Fixed Grid set to 1/4 makes the snare move trivial.

## When to use
Use when the producer wants a slower, heavier, or more spacious drum feel without slowing the rest of the arrangement (synths, vocals, melody timing all stay).

## When NOT to use
Do not use if they want the whole track slower (use `setTempo` instead), or if the track is already at a tempo where half-time would feel sluggish (below ~110 BPM half-time tends to feel like a mistake rather than a style).
