---
id: print-reverb-tail
title: Print reverb tails to audio for mix-time control
tags: [technique, reverb, workflow, mixing]
synonyms: [render reverb, freeze reverb tail, bounce reverb, reverb to audio, print and process]
intent: shape-workflow
related: [resampling, parallel-saturation, mix-a-vocal]
spv: []
source_channel: "Multiplier"
source_video_url: "https://www.youtube.com/watch?v=gfzNp0dzpjU"
source_video_title: "How-to Make Alien Bass from a Vocal"
---

## What this teaches
A reverb tail bus stays "live" — every change to the source ripples into the tail in real time. Bouncing the tail to a dedicated audio track converts it into material you can EQ, filter, gate, automate, and chop without affecting the dry source. Producers often gain more mix control over a single printed tail than over hours of return-track tweaking.

## Why it matters
Once printed, the tail is a clip. You can mute it during dense sections, filter it down to ear candy in a transition, reverse a chunk for a swell, or sidechain it against the kick — none of which are practical on a live send.

## How to do it in Live 12 stock devices
1. Insert your reverb of choice (**Hybrid Reverb**, **Reverb**, or a third-party) on a return track or directly on the source.
2. Solo the source + reverb in a recorded section. Set the reverb's wet/dry to 100% if on the source; if on a return, route the return's output to a new audio track.
3. Create a new audio track. **Resampling** as input source, arm record, set monitor to **Off**. Play the section through and record.
4. Mute the original reverb path. Drag the new clip into place if needed.
5. On the printed tail's track, add **EQ Eight** with a high-pass at 200-400 Hz (kills any tail mud), and an **Auto Filter** or low-pass for filterable transitions.
6. Automate the tail track's volume, filter cutoff, and mute to taste — the tail becomes a layered element, not a pass-through wash.

## When to use
- Sustained vocal phrase tails that need surgical EQ.
- Long reverb tails in breakdowns that should swell, get filtered, and drop.
- Reverb sends that conflict with the kick — sidechain the printed tail rather than the live send.
- Whenever you find yourself reaching for "more reverb but only sometimes" — print and automate instead.

## Pitfalls
- Forgetting to mute the live reverb after printing — you double the wet signal.
- Printing too short — let the tail decay fully to silence before stopping record, or it sounds clipped.
- Printing at a sample rate or bit depth mismatched from the project — Live handles this, but committing only the tail's audible content (don't print a 10-second silence afterward) saves disk.

## Source
Multiplier — Alien Bass from a Vocal. https://www.youtube.com/watch?v=gfzNp0dzpjU
