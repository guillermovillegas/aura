---
id: search-strategy
title: Sound sourcing search strategy
tags: [ableton-library, library, strategy, search, workflow]
synonyms: [search strategy, sound sourcing, find sounds, search order, preset search]
intent: reference-library
related: [factory-packs, user-library, splice-integration, preset-formats]
spv: []
---

## The decision tree (follow in order — do not skip)
When the user asks for any sound (a kit, a bass, a pad, a one-shot, a vocal), the agent must walk this tree:

### Step 1: listLivePresets
Call `listLivePresets("<query>", {category?, fileType?})` first.
- For drum kits: `{category: "Drums", fileType: "adg"}` to get rack presets with samples baked in
- For synths: `{category: "Synths"}` or `{category: "Bass"}` or `{category: "Pads"}`
- For audio effects: search by effect class name ("reverb", "compressor")

If results look usable (the top hit name plausibly matches the request), pick one and call `loadLivePreset(trackIndex, presetPath)`. Done.

### Step 2: findSample (if Step 1 was thin)
If listLivePresets returns nothing relevant, call `findSample("<query>", k)`.
- Searches all indexed folders: User Library/Samples, Splice/, any folder added via `indexFolders`.
- For drum kits, query individual elements: findSample("kick punchy"), findSample("snare snappy"), then `buildDrumKit({trackIndex, samples: {kick, snare, ...}})` to assemble on a Drum Rack.
- For one-shots: findSample returns a sample path; `loadSampleIntoDrumPad` or load via Simpler.

### Step 3: Broaden the query
If both listLivePresets AND findSample return thin/empty, broaden the query:
- Drop modifiers: "punchy house kick" → "house kick" → "kick"
- Drop genre: "deep house bass" → "bass"
- Try synonyms: "lead" → "synth" → "wavetable"

Then retry Step 1 with the broader query.

### Step 4: freesound_search (last resort)
Only after Steps 1-3 fail. Requires the user to have set a Freesound API key in Settings. If not set, surface that cleanly: "Freesound key not configured; either set it in Settings or drag a sample into Live yourself."

### Step 5: Never bare-load and stop
NEVER `loadDevice("Drum Rack")` and call the track done. A bare Drum Rack is silent. A bare Operator is a sine wave. If you've exhausted Steps 1-4 and have nothing, EITHER:
- Tell the user explicitly the track is empty and needs content
- OR fall back to a synth-only path: load Wavetable + apply SPV for tonal shaping (works for melodic content, NOT for drums)

## Why this order
- Step 1 is fastest and gives best-curated results (factory + user content the user has chosen).
- Step 2 broadens to raw samples for cases where no preset captures the request.
- Step 3 acknowledges that user queries often have over-specific modifiers.
- Step 4 is network-bound, requires credentials, and the result is uncurated. Last resort.

## Anti-patterns to avoid
- Calling `loadDevice("Operator")` then walking away. The track makes a sine; the user can't use it.
- Skipping straight to freesound_search when the user's own library probably has the sound.
- Loading a .adv Drum Rack patch expecting it to have samples (it won't — only .adg does).
