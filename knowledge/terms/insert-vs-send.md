---
id: insert-vs-send
title: Insert vs Send
tags: [term, routing, effects, vocabulary]
synonyms: [insert, send, return, aux, bus, insert-effect, send-effect, fx-return, parallel, in-line, on-the-track]
intent: explain-term
related: [pre-post-fader, wet-dry]
spv: []
---

## What producers mean
An insert is a device placed directly in a track's signal chain — 100% of the signal goes through it. A send routes a copy of the signal to a Return track, where the effect lives and gets mixed back in. Inserts for stuff that defines the sound of the track (EQ, comp, distortion, character). Sends for shared effects (reverb, delay) that multiple tracks should sit in together — saves CPU and creates a coherent space.

## Practical ranges
- CPU: one reverb on a Return shared by 8 vocals ≪ eight reverbs as inserts
- Number of typical Returns in a session: 2-6 (reverb short, reverb long, delay, parallel comp/saturation)
- Send levels: -20 to -10 dB common; up to 0 dB for heavy throws
- Inserts per track: usually 3-8 (EQ → comp → character → EQ → other) but no hard rule

## How it shows up in Live 12 stock devices
- Insert: drop any device onto the track's device chain — Reverb, EQ Eight, Compressor, Saturator, etc.
- Return tracks: created via Create > Insert Return Track (or hotkey Cmd/Ctrl+Alt+T)
- Sends panel: each track shows one Send knob per existing Return (A, B, C…)
- Return chain device: typically Reverb or Delay with Dry/Wet at 100%
- Group tracks: another way to share processing — bus several tracks, insert effects on the group

## Common usage patterns
- Vocal chain: EQ Eight (insert) → Compressor (insert) → Saturator (insert) → send to Reverb Return
- Drum bus glue: Group the drums, insert Glue Compressor on the group, send the group to a parallel comp Return
- Shared room sound: every track sends a touch to a Reverb Return — instant cohesion
- Don't put a reverb as insert on a vocal at 30% wet if other tracks need the same space — use a Return

## When the user says…
- "put a reverb on the vocal" → ambiguous; default to a Send to a Reverb Return unless they want isolated/character
- "add it as an insert" / "in-line" / "on the track" → device directly on the track
- "send it to the reverb" / "use the aux" → send to a Return track
- "share the reverb" / "same space" → send all relevant tracks to one Return
- "parallel comp" → usually means Return with a smashed comp, or in-place via Dry/Wet
