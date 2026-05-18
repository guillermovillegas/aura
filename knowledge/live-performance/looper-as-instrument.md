---
id: looper-as-instrument
title: Looper as an instrument (vs as a recording device)
tags: [live-performance, looper, looping, layering]
synonyms: [looper, loop pedal, live looping, build a loop, layer the loop, overdub, looper as instrument, loop station, looping workflow]
intent: live-performance
related: [capture-midi, follow-actions, push-3-workflow]
spv: []
---

## What producers mean
Live's **Looper** device can be used two completely different ways. As a **recording device** it captures a passage to be edited later — set-and-forget, more like a tape loop. As an **instrument** it's a performance tool you play in real time: layering passes, dropping out, multiplying loop length, reversing, half-speeding, all live. Producers say "I'll loop the chorus and overdub on top" when they mean the instrument approach; "let it loop and we'll edit later" means the recording approach.

## How to do it in Live 12 Suite
Loading and configuring Looper:
1. `loadDevice(trackIndex, 'Looper')` on an audio track. Arm the track and set monitoring to **Auto** so input passes through.
2. The big central button cycles states: **Stop → Record → Play → Overdub → Play...**. Click to advance, or MIDI-map it to a footswitch / pad for hands-free.
3. **Song Control** — set to "Trigger" so transport changes don't disturb the loop. Or set to "Start Song" if you want pressing Record to also start Live's transport.
4. **Quantization** — set to 1 bar so loop starts/stops snap to musical time. None for free-time looping.

As an instrument (the performance setup):
1. Map the central button to a controller pad — `setMidiMapping` or learn via Live's MIDI Map mode (Cmd+M).
2. Map **Multiply** to a second pad — doubles the loop length, so a 2-bar phrase becomes 4 bars and you can overdub more variation.
3. Map **Reverse** to a third pad — flips the loop in place. Great for transitions.
4. Map **x2 / :2 (speed)** to encoders — half-speed or double-speed during play for dub-style effects.
5. Map **Clear** to a pad far from the others (you do not want to fat-finger this mid-set).
6. **Feedback** in Overdub mode — set below 100% so old layers fade as you overdub new ones (decaying loop). At 100% every layer persists; at 50% the loop is constantly evolving.

Performance flow:
1. Hit Record on the downbeat, play the first bar, hit again at bar boundary → loop captures and starts playing.
2. Overdub additional layers on subsequent loops — bass on loop 2, chord stab on loop 3, vocal on loop 4.
3. Use Multiply to extend before adding a variation that wouldn't fit the original length.
4. Reverse for a transition into a new section, then Clear and start the next loop.

As a recording device (the simpler use):
1. Record a single pass, leave it looping, capture the audio for later editing — Render-to-Track or right-click the Looper → Export Audio.
2. No live manipulation; the loop is a workspace, not an instrument.

Aura tools: `loadDevice` for Looper, `setDeviceParam` for Feedback / Speed / Quantization, MIDI mapping happens outside the API and Aura should describe the controller setup the producer needs.

## When to use
Solo live performance, busking, sketching arrangements from a single performer, live looping showcases (Reggie Watts style), generative jams.

## When NOT to use
Multi-track sessions where you have time to record passes to separate clips — Live's clip system is more flexible and editable than Looper for studio work. Don't use Looper as the master recorder for a long song; the editing is harder than just recording to clips.
