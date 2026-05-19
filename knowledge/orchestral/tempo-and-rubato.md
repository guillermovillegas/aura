---
id: tempo-and-rubato
title: Tempo and rubato (non-linear time)
tags: [orchestral, tempo, rubato, conducting, tempo-automation]
synonyms: [rubato, tempo automation, conductor, ritardando, accelerando, free time, non-linear tempo, warp markers]
intent: shape-orchestral-production
related: [orchestral-in-live-12, synchronization-and-hit-points, tension-release-pacing]
spv: []
---

## What it is
Orchestral music — especially Romantic and film-score writing — does not live on a fixed click. Conductors push and pull the tempo to shape phrasing, breathe between sections, and place hit points. Recreating this in a DAW is the difference between "MIDI orchestra" and "performed orchestra".

## Tempo terms
- **Rubato** — flexible time; slight push and pull throughout a phrase, returning to the underlying pulse
- **Ritardando (rit.)** — gradually slowing
- **Accelerando (accel.)** — gradually speeding up
- **Fermata** — hold a note longer than its written value (no fixed amount)
- **A tempo** — return to the previous tempo after a deviation
- **Stringendo** — pressing forward, urgent tempo push (often into climax)

## Where to use tempo flex
- **Phrase endings** — a slight ritardando into a cadence (1-3 BPM) softens the arrival
- **Section transitions** — a small push or pull between contrasting sections marks the change
- **Climax approach** — a stringendo of 4-8 BPM into the climax intensifies the arrival
- **After the climax** — a relaxation back to slower-than-original tempo for resolution
- **Solo passages** — soloists pull and push more freely; the underlying accompaniment follows

## Two approaches in Live

### 1) Tempo automation lane (variable tempo across the whole project)
Right-click the Master track header → Unfold All Tracks → the tempo automation lane appears in the Master track. Draw tempo curves with breakpoints. This is the most natural approach for through-composed orchestral cues.

Example for an 8-bar phrase with rit.: start tempo at 100 BPM, hold for 6 bars, draw a curve descending to 92 BPM by the end of bar 8, then jump back to 100 BPM at bar 9 ("a tempo").

### 2) Warp markers (for audio-anchored material)
If you're working against picture or to a tempo-stable rendered audio reference, warp markers stretch audio while leaving MIDI on the underlying tempo grid.

## Conductor-style automation in Live 12
- Use the smallest reasonable change — 1-2 BPM differences are audible
- Curve the automation; linear segments sound mechanical
- For ritardando into a cadence, change tempo across the LAST bar of the phrase, not over the whole phrase
- Always set a tempo waypoint at "a tempo" so the next phrase starts at the right pulse

## Per-section tempo variation
Some film composers (notably Eric Whitacre, James Newton Howard) push individual sections in time relative to others — strings linger slightly behind woodwinds for a "leaning into the phrase" effect. In a DAW, this is most easily faked by adding a +6-10 ms Utility Delay on the lingering section rather than per-section tempo lanes.

## How to evoke in Live 12 stock devices
- Open the Master tempo automation lane (right-click Master → Unfold Tracks)
- Draw tempo waypoints at phrase boundaries, with curves between
- Set the metronome to follow tempo automation so the click moves with your performance
- For Mac/PC keyboard rubato capture: enable Capture MIDI, play in freely against no click, then quantize lightly (35% strength) to preserve micro-timing

## Common pitfalls
- Forgetting to return to tempo — once you pull, you must reset, or the cue continues at the lower speed
- Tempo automation breaking sample-library timing — some libraries with built-in tempo-locked arpeggiators don't follow tempo automation cleanly; bounce those tracks to audio first
- Excessive rubato — every phrase rubato'd loses meaning; reserve flex for moments that benefit

## When to invoke
User asks for "rubato", "tempo flex", "ritardando", "slow down", "speed up", "conductor", "tempo automation", "free time", "non-linear tempo".
