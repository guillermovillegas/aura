---
id: midi-mapping-live-use
title: MIDI mapping for live use
tags: [live-performance, midi, mapping, controller]
synonyms: [midi map, map the controller, learn mode, cmd m, assign cc, map to macro, map clip launch, midi learn, controller mapping]
intent: live-performance
related: [push-3-workflow, scene-launching-conventions, looper-as-instrument]
spv: []
---

## What producers mean
MIDI mapping is the act of assigning a physical control on a hardware controller (knob, fader, pad, footswitch) to a parameter inside Live (clip launch, macro, transport, device parameter). For live performance, well-planned MIDI mapping is the difference between standing still poking the laptop and actually performing — every important move should be on hardware so your eyes can stay off the screen.

## How to do it in Live 12 Suite
Live's MIDI Map mode is the universal mapping tool — works on any parameter Live exposes.

Mapping workflow:
1. Hit **Cmd+M** (Ctrl+M on Windows). The interface turns blue and parameters become highlighted as mappable.
2. Click any parameter in Live (a clip slot, a knob, transport, fader, macro).
3. Touch the physical control on your hardware — the controller sends MIDI, Live captures the message, and the mapping is registered.
4. Hit Cmd+M again to exit map mode.

Mappings list panel (left edge in map mode) shows everything mapped — useful for auditing a performance set before going live.

What to map for performance:
1. **Clip launch pads** — map a pad grid to the clip slots in your performance scenes. Push 3 does this natively; for generic controllers, map each scene's clips individually.
2. **Scene Launch column** — map a row of pads to scene launches so you can advance section by section with one hand.
3. **Master FX macros** — load a Rack on the master with macros for filter sweep, reverb wet, beat repeat. Map the 8 knob row to these macros. This is your "live tweak" surface.
4. **Transport** — Play/Stop/Record on dedicated transport buttons. Even if you don't punch in live, you need to be able to hit Play without the laptop.
5. **Looper controls** — central button, Multiply, Reverse, Clear (see `looper-as-instrument`).
6. **Crossfader A/B assignments** — for DJ-style mixing between two halves of the track list, the crossfader plus track Crossfade Assignments give you a DJ mixer inside Live.

Range and curves:
1. After mapping, the Mappings panel shows Min and Max ranges for each. Default is 0–127. For a filter sweep you might want 30–127 so the bottom of the knob travel still passes some signal.
2. **Takeover Mode** in Live's Preferences (MIDI tab) determines how a knob picks up an existing parameter value: Pickup (must cross current value), Value Scaling (smooth interpolation), None (jumps immediately). Pickup is safest for live use.

CC-vs-Note mappings:
- Pads sending notes → ideal for clip launches and momentary toggles.
- Knobs/faders sending CC → continuous controls (macros, mixer levels, device params).

Aura tools: Live's MIDI mapping API isn't exposed cleanly to most MCP servers. Aura's role is to suggest the mapping plan (which parameters belong on hardware) and let the producer execute the map with Cmd+M. `setMacro` and `setDeviceParam` mirror what the mapped knobs control.

## When to use
Every live performance, hybrid DJ sets, hands-free studio sessions, jam workflows where you don't want to break flow with mouse clicks.

## When NOT to use
Pure studio composition where the mouse is fine. Don't over-map — having 200 controls available means scanning to find the right one mid-set. Pick the 16–32 moves that matter and map only those.
