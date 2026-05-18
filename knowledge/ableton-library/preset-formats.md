---
id: preset-formats
title: Ableton preset file formats
tags: [ableton-library, library, formats, presets]
synonyms: [adg, adv, als, alc, ableton formats, preset file types]
intent: reference-library
related: [factory-packs, user-library, search-strategy]
spv: []
---

## Format reference
Live uses XML-based file formats with extensions denoting scope:

- **.adg — Ableton Device Group**: a Rack (Instrument Rack, Drum Rack, Audio Effect Rack, MIDI Effect Rack). Can contain multiple devices chained inside the rack, macro mappings, and embedded samples. The standard format for kits and complex presets. Drum Rack .adg files ship with samples baked in — they sound on load.
- **.adv — Ableton Device Patch**: a single-device preset. E.g., a Wavetable patch, an EQ Eight curve, a Compressor setting. No rack wrapper, just one device's saved state.
- **.als — Ableton Live Set**: a full project file. Contains all tracks, devices, clips, automation, audio references. Loaded via Live's "Open" — not directly addressable by Aura's loadLivePreset.
- **.alc — Ableton Live Clip**: a saved MIDI or audio clip. Includes MIDI notes (or audio reference), associated devices, and groove. Can be loaded into a clip slot.
- **.alp — Ableton Live Pack**: a packaged install bundle. Live unpacks these into Packs folder; not directly addressable.
- **.amxd — Max for Live device**: M4L patches. Aura.amxd is one. Loaded via loadDevice.

## What listLivePresets returns
listLivePresets returns both .adg and .adv files. Filter via the `fileType` parameter:
- `fileType: 'adg'` — get racks only (preferred for kits and complex multi-device patches)
- `fileType: 'adv'` — get single-device patches (e.g., a specific Wavetable lead)
- omit — get both

## Practical guidance for the agent
- **For Drum Racks: always prefer .adg.** A .adg Drum Rack has samples loaded in every pad and sounds on load. A bare Drum Rack (loaded via loadDevice) is silent until you buildDrumKit or loadSampleIntoDrumPad each pad.
- **For melodic instruments: .adv is fine** — it's a single instrument patch with all controls set, fully audible on load.
- **For multi-device chains (e.g., "guitar with chorus and delay built in"): .adg** — rack-wrapped chains are the only format that carries multiple devices.
- **For full projects: .als** — but loading a .als typically replaces the current set. Don't use unless the user explicitly wants to open a project.

## File location convention
Factory pack presets live under Live's packs folder (varies by OS, installed via the Packs panel). User-saved presets live in `~/Music/Ableton/User Library/Presets/` (macOS). Both are searched by listLivePresets.
