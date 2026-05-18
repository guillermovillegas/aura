---
id: outros-and-cold-ends
title: Outros and cold ends
tags: [song-structure, arrangement, outro, ending]
synonyms: [fade out, cold stop, hard end, dj outro, song ending, ritard ending, breakdown ending, tag ending]
intent: shape-arrangement
related: [intro-conventions, dance-music-structure, verse-chorus-bridge]
spv: []
---

## What producers mean
The outro is how the track ends. Common forms: **fade-out** (gradual volume drop over 8–16 bars — the classic radio ending), **cold stop** (everything cuts on a downbeat, optionally with a tail), **DJ outro** (32 bars of drums-only, mirror of the intro, for mixing into the next track), **breakdown-to-nothing** (strip elements one by one over 16 bars until silence), **tag ending** (repeat the chorus's final line over a sustained chord), and **ritardando** (slow the tempo into the final hit, more common in rock/orchestral). Choice of ending is a compositional commitment that listeners read as part of the track's identity.

## How to do it in Live 12 stock
- **Fade-out**: in Arrangement View select the master track. Draw a volume automation envelope from 0 dB to -inf over 8–16 bars. Use **Bezier handles** on the breakpoint for a curve (an exponential fade sounds more natural than linear — listeners perceive the last 12 dB as "ending fastest"). Set the master's clip end past the silence so the tail doesn't truncate.
- **Cold stop**: arrange all clip end-points to land on the same beat. Use **setClipLoop** off and trim every clip to the final downbeat. Optional reverb tail — bus a Reverb send with **Decay 4–8 s**, automate the send fully open on the final hit so the room rings after the cut.
- **DJ outro**: mirror your intro. If the intro is 32 bars of drums + perc with no melody, do the same in reverse — strip melody and bass from the last drop's exit, leave 32 bars of drums and atmosphere. Make sure the kick continues to the very last bar so DJs can beat-match the outgoing.
- **Breakdown-to-nothing**: over the last 16 bars, remove one element every 4 bars — drums first, then bass, then pad, then lead, ending with reverb tail of the last hit. **removeElements** on a per-section basis.
- **Tag ending**: loop the final 1–2 bars of the chorus with the lead vocal line, sustain a single chord underneath, repeat 2–4 times. The last repeat ends on a sustained tonic chord with a slow fade or hard cut.
- **Ritardando**: insert a **tempo automation envelope** on the master track. Decelerate from the project tempo to ~70% over the final 2–4 bars. Live's master tempo follows automation; arrange the final hit on a specific bar/beat then let the tempo curve pull it. Combine with crash cymbal + sustained chord for the rock ending.
- Always commit the chosen ending — leaving a track unended ("I'll figure out the outro later") is the most common reason songs stall in production.

## When to use
Every track needs a chosen ending. Match the form to the genre and context: fade for radio pop, cold stop for sync edits, DJ outro for club releases, breakdown-to-nothing for albums, tag ending for soul/R&B, ritardando for rock/classical.

## When NOT to use
Avoid fades on club releases — DJs hate them because there's no clean mix-out point. Avoid cold stops on radio pop where the format expects an exit ramp. Avoid 32-bar DJ outros on streaming-era pop where listeners skip after 0:15 of post-hook drums.
