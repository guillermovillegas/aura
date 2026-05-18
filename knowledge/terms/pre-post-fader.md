---
id: pre-post-fader
title: Pre-fader / Post-fader sends
tags: [term, routing, mixing, vocabulary]
synonyms: [pre-fader, post-fader, pre, post, send-mode, cue-send, headphone-send, fader-independent, fader-follows]
intent: explain-term
related: [wet-dry, insert-vs-send]
spv: []
---

## What producers mean
A send taps signal off a track and routes it to a return (typically for reverb, delay, parallel processing). Post-fader = send level follows the track fader (pull the fader down, the reverb goes down too — usual choice). Pre-fader = send level is independent of the fader (you can mute the dry channel but keep the wet — useful for cue mixes, "all wet" effects, or freezing the FX level while riding the dry).

## Practical ranges
- Default behavior in Live: sends are Post-fader
- Cue / headphone send (monitor mix): Pre-fader so performers hear themselves regardless of main mix
- "100% wet vocal effect throw" trick: Pre-fader send, pull track fader to -inf for an isolated wet
- Typical send amount feeding a reverb return: -20 to -10 dB
- Typical send to parallel comp return: -10 to 0 dB

## How it shows up in Live 12 stock devices
- Each Return track has a Pre/Post toggle (small "Pre" / "Post" button at top of the Return) — sets the mode for that Return globally across all tracks sending to it
- The toggle is in the Mixer view header of the Return track, not per send
- Send knobs: each track has one Send per Return; range -inf to +6 dB
- Sends-only mode: a track can be set to "Sends Only" so its main output goes nowhere — only the sends pass

## Common usage patterns
- Vocal throw: set Delay return to Pre, put a long delay on it, pre-fader send only on the moment, mute the dry slice
- Headphone cue for tracking: dedicated Pre-fader return going out a different physical output
- Almost everything else: leave returns Post so reverb follows the mix
- Sidechain via send: pre-fader can keep a stable trigger even when dry fader changes

## When the user says…
- "pre-fader" / "make it independent of the fader" → switch Return to Pre
- "post-fader" / "default" / "follows the fader" → Return on Post
- "send is pre or post?" → check the Pre/Post button on the Return track header
- "make it a cue / headphone mix" → Pre-fader Return
- "all wet throw" → Pre-fader Return + pull dry fader down
