---
id: user-library
title: User Library structure
tags: [ableton-library, library, user, presets, samples]
synonyms: [user library, my library, ~/Music/Ableton, personal presets]
intent: reference-library
related: [factory-packs, search-strategy, preset-formats]
spv: []
---

## Path
On macOS: `~/Music/Ableton/User Library/`
On Windows: `~/Documents/Ableton/User Library/`

## Structure
The User Library is Live's writable scratchpad for the user's own saved content. Standard subfolders:

- **Presets/** — User's saved device patches (.adv) and racks (.adg). Subdivided by category:
  - Presets/Instruments/ (Wavetable, Operator, Drum Rack, etc. — one folder per device class)
  - Presets/Audio Effects/
  - Presets/MIDI Effects/
  - Presets/Drums/ — Saved Drum Racks live here.
- **Samples/** — User's saved audio files. Anything dragged in via Live's browser ends up here. Live also writes recorded audio, frozen tracks, and bounces here.
  - Samples/Imported/ — Files Live converted/imported.
  - Samples/Recorded/ — Live's audio recordings.
- **Defaults/** — Override the default state of devices and tracks. Putting a .adv in `Defaults/Instruments/Wavetable.adv` makes that the new default Wavetable.
- **Clips/** — User-saved clips (.alc).
- **Sets/** — User Library sets (rarely used; most .als files live elsewhere).

## How the agent should use this
- `listLivePresets(query, {category})` searches BOTH the User Library and factory packs. Results from User Library carry weight — the user has curated these.
- `findSample(query, k)` searches indexed sample folders. The User Library/Samples folder should be indexed via `indexFolders` at app boot. If it isn't, surface that.
- When the user says "load my snare" or "use the kit I made", they mean User Library content. Search with category="Drums" or fileType="adg".
- When saving for the user, write to User Library paths (handled by Live itself when the user right-clicks "Save").

## Discovery
On first run, prompt the user to index their User Library and Splice folders via `indexFolders`. Without this, findSample is empty.
