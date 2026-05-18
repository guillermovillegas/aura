---
id: key-tempo-detection
title: Key and tempo detection
tags: [sampling-technique, warping, key-detection, workflow]
synonyms: [auto-warp, auto-tempo, detect bpm, detect key, key tag, find the key, scan key, tempo scan, warp from bar 1]
intent: sampling-technique
related: [time-stretch-artifacts, chop-and-flip]
spv: []
---

## What producers mean
Live 12 introduced automatic key + scale detection on audio clips, alongside its long-standing auto-warp (auto-tempo detection). Producers use these to sort sample libraries and lock loops to the session's key/tempo without manual analysis. They also routinely have to **override** Live's guesses — auto-detection gets fooled by half-tempo loops, sustained drones, key-ambiguous chords, and atonal/percussive material.

## How to do it in Live 12 stock
- **Tempo detection on import:** drop an audio file onto a track. Live runs auto-warp, places transient and warp markers, and reads tempo from the file's metadata or estimates it. The clip's **Seg. BPM** field shows the detected tempo. Watch out — a 70 BPM hip-hop loop is often detected as 140 BPM; a 174 BPM DnB loop as 87 BPM. Both are mathematically correct; only one matches the producer's intent.
- **Manual tempo override:** in the clip's **Sample** tab click the **":2"** or **"x2"** button next to Seg. BPM to halve or double. If warp markers landed on the wrong transients, right-click the clip → **Warp From Here (Straight)** to retry from a clean downbeat, or right-click a warp marker → **Set 1.1.1 Here** to re-anchor bar 1.
- **Key detection:** select the clip — the **Key** indicator appears in the Sample tab and on the Browser preview. Live 12 tags the root and scale (major/minor). Browser items show key/scale icons; filter the Browser by **Key/Scale** to find samples that match the session.
- **Project key and "to project":** set **Master Key** in the top bar (Live 12). When a clip's **Auto** Pitch / Key flag is on, pulling it into a session transposes it to the project key. Use this to instantly try a sample in your song's key without manual semitone math.
- **Manual key override:** if Live guesses C major but your ear says A minor (relative minor, same notes), correct in the Sample tab's Key dropdown. Live's detector cannot tell major from its relative minor with high confidence.
- **Atonal / drum material:** turn the key tag off. Don't waste time fighting the detector on hats and snares.
- **Workflow:** before pitching a melodic loop, A/B against the project root by playing a sine on the root note from Operator. If the loop clashes, transpose in 1-semitone steps via the clip's **Transpose** until it sits.

## When to use
Anytime you import a sample library, build a chops folder, or want loops to follow the session key/tempo. Essential for fast browsing on large libraries.

## When NOT to use
Don't trust the detector blindly for one-shots, sparse drones, or non-Western tonalities. Always confirm by ear before committing arrangement decisions. Skip key detection for purely percussive content.
