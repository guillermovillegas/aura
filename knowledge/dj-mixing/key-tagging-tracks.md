---
id: key-tagging-tracks
title: Key tagging tracks for a DJ library
tags: [dj-mixing, library, organization, key, bpm]
synonyms: [tag the library, key tag, bpm tag, organize tracks, mixed in key, label by key, library prep, file naming, color code tracks]
intent: dj-mixing
related: [harmonic-mixing-camelot, beatmatching-conventions, cue-points-and-loops]
spv: []
---

## What producers mean
Key tagging is the prep work of analyzing every track in your library, determining its key (and ideally BPM), and storing that information somewhere visible so you can pick compatible tracks fast during a set. The phrase covers analysis (running detection), notation (Camelot vs musical key), and the storage method (filename, ID3 tag, color, folder). A well-tagged library is the difference between fluid harmonic mixing and stopping to think mid-set.

## How to do it in Live 12 Suite
Live 12 detects key on warped clips but doesn't surface it as queryable metadata in the browser the way Rekordbox or Serato do. The workflow has to combine third-party analysis with Live-visible tags.

Analysis step (once, batch):
1. Run the library through **Mixed In Key** (the industry standard, paid) or **rekordbox** (free, Pioneer's DJ software) or **Serato DJ**. Either tool analyzes BPM and key for every file and writes results into the ID3 tag.
2. Mixed In Key uses Camelot notation natively (1A through 12B). rekordbox uses musical key (Am, C#m, etc.). Pick one and stick to it.
3. Re-analyzing every few months as you add tracks keeps the library current.

Storage step (where the tag lives so Live can show it):

**Option 1 — Filename encoding (most reliable)**
1. Rename files to include key and BPM: `[8A][128] artist-track-name.wav`.
2. The Live browser shows filenames in full — instant visual scan.
3. Tools like **Music Folder Organizer** or shell scripts can batch-rename based on ID3 tags.

**Option 2 — Color coding (visual)**
1. Live lets you color clips, but not files in the browser. To use color, you'd have to drop each track into a Set as a clip first.
2. Map a color to each Camelot position (red = 1A, orange = 2A, etc.). Adjacent Camelot keys get adjacent colors so visual scanning aligns with harmonic compatibility.

**Option 3 — Folder structure**
1. Sort tracks into folders per key: `/Library/8A/`, `/Library/8B/`. Browse by folder.
2. Slow for sets that move across keys but unambiguous.
3. Combine with BPM subfolders if the library is large: `/Library/8A/128bpm/`.

**Option 4 — ID3 comment field**
1. Mixed In Key writes the Camelot code into the Comment ID3 tag. Live's browser does NOT display Comments by default but does show some ID3 info on selection.
2. Useful for cross-software portability — the same tag works in Rekordbox, Traktor, Serato.

Live-specific recommendations:
1. Use **filename encoding** as the primary tag — most reliable inside Live.
2. **Pre-warp** every track before importing to a set. Warped clips show detected key on hover in the Live 12 browser.
3. Tag BPM in the same prefix: `[8A][128]` lets you spot key + tempo at a glance.

Aura tools: file-level metadata sits outside the Live API. Aura can suggest the naming scheme and help generate batch-rename commands, but the analysis happens in external tools.

## When to use
Any DJ planning to work harmonically (see `harmonic-mixing-camelot`), anyone building a library of more than ~100 tracks, anyone preparing for a gig where pre-selected tracks matter.

## When NOT to use
Cut sets and hip-hop sets where key compatibility matters less. Spontaneous sets where you're flying by ear. Don't over-engineer tags for a 20-track set you'll memorize anyway.
