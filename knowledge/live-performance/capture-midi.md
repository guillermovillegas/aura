---
id: capture-midi
title: Capture MIDI — recovering a "lost" performance
tags: [live-performance, midi, capture, workflow]
synonyms: [capture midi, capture the jam, recover the take, lost performance, cmd shift c, capture last performance, save the jam, retroactive recording, jam-first workflow]
intent: live-performance
related: [push-3-workflow, looper-as-instrument, scene-launching-conventions]
spv: []
---

## What producers mean
Capture MIDI is one of Live's most beloved features: a buffer that's always silently recording your MIDI input, so if you play something great while noodling without record armed, you can hit **Cmd+Shift+C** (Ctrl+Shift+C on Windows) and Live will retroactively turn that performance into a clip. The phrase "jamming-first workflow" describes building tracks by playing freely without pressing record, then capturing the moments that worked. The shortcut is muscle memory for most modern Live users.

## How to do it in Live 12 Suite
Capture MIDI requires nothing but a MIDI track that has an instrument loaded and is currently selected — there's no "arm" needed for capture itself.

The shortcut and behavior:
1. Play something on a controller into a MIDI track with any instrument loaded. The track does NOT need to be armed for record.
2. Hit **Cmd+Shift+C** at any time after.
3. Live looks at the input buffer (default ~10 minutes of MIDI history), finds the loop length that best fits what you just played (auto-detected from groove), and drops a clip into the currently focused scene with that MIDI.
4. Live also sets the global tempo to match if no tempo was set, and aligns the bar grid to the downbeat of your performance.

When does this matter:
- **Jamming-first composition** — start Live, load a synth, play freely while the transport is stopped. When a phrase clicks, Cmd+Shift+C and you have your verse melody as a clip.
- **Push-driven beat-making** — same idea on Push: noodle on the pads, hit Capture, you have the loop.
- **Live performance recovery** — if a singer ad-libs something beautiful into a MIDI-driven vocoder track during sound check, Capture turns it into a clip.

Caveats:
1. Capture only works on MIDI tracks. Audio is not buffered the same way — you must arm and record audio.
2. The track must have received MIDI recently — if you switched tracks or the buffer cleared, Capture has nothing to grab.
3. Capture works best with a tempo grid Live can latch onto. Rubato or tempo-free playing may produce a clip with awkward bar alignment.
4. Live 12 improved the auto-loop-detection — short cyclical phrases now snap to their natural loop length more reliably than in Live 11.

Workflow integration:
1. Set the focused scene to where you want the captured clip to land before hitting Capture.
2. After capture, audition the clip — if the loop length is wrong, drag the loop brace in clip view to extend or shorten.
3. If the captured clip lands at the wrong tempo, undo (Cmd+Z) clears the capture and you can try again with a manually set tempo.

Aura tools: `captureMidi()` is the MCP tool that mirrors the shortcut. Aura should suggest it any time the producer says "I just played something good, can we save that?" or "I wasn't recording, did we lose it?". The answer is almost always: hit captureMidi before doing anything else.

## When to use
Sketching, composition, jam-first workflows, recovering accidental brilliance, livestreams where you don't want to break flow to arm tracks. Should be a reflex any time good MIDI just happened.

## When NOT to use
Audio recording — Capture doesn't work for audio. Heavily edited multi-track sessions where you've already moved past the sketch phase. Performances that need to be locked to a specific click track from bar 1 — Capture's tempo guess might disagree.
