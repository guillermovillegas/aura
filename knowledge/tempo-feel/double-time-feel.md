---
id: double-time-feel
title: Double-Time Feel
tags: [tempo-feel, groove, drums]
synonyms: [double-time, double time, doubletime, dnb feel, drum and bass feel, jungle feel, footwork feel, busier drums, faster drums same tempo, amen feel]
intent: shape-arrangement
related: [half-time-feel, tempo-direction, tempo-genre-targets, swing-groove]
spv: [double-time@feel, dnb@feel, busy@drums]
---

## What producers mean
Double-time means the drums *feel* twice as fast while the BPM stays the same. Snare moves from beats 2 and 4 to every off-beat (the "and" of each beat), and kicks/hats double up. This is how 85 BPM hip-hop turns into a 170 BPM jungle/DnB feel without any actual tempo change. Producers asking to "make it DnB-ish" or "give it that jungle thing" over an existing slow track usually mean double-time, not a tempo retarget.

## How to achieve it in Live 12 stock devices
- Do NOT call `setTempo`. The project BPM is unchanged.
- Rewrite the drum MIDI: snare on every off-beat (1.5, 2.5, 3.5, 4.5 in 4/4), kicks subdivided to 8ths with a syncopated pattern, hats to 16ths or rolling 32nds.
- Consider a breakbeat-style ghost-snare pattern (low-velocity 16ths around the main hits) for a jungle feel.
- Use Live's Drum Rack with a tighter snare sample, and reduce snare decay so the busy pattern stays legible.
- Optionally apply a Groove Pool swing of 50-54% to keep the busy pattern from sounding rigid.

## When to use
Use when the producer wants drums to drive harder or feel more energetic without speeding up the song (vocals and melody must stay where they are).

## When NOT to use
Do not use if they actually want the whole track faster (use `setTempo`), or on songs already at DnB/footwork tempos where double-time would push the drums past audible groove and into noise.
