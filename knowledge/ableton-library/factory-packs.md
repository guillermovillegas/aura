---
id: factory-packs
title: Live 12 Suite factory packs
tags: [ableton-library, library, factory, packs, presets]
synonyms: [factory packs, ableton packs, live 12 packs, suite content, factory library]
intent: reference-library
related: [user-library, search-strategy, preset-formats]
spv: []
---

## What you should know
Live 12 Suite ships with extensive factory content. Before falling back to bare devices or freesound_search, check what's already on disk. listLivePresets indexes these. Below are the major packs and their character.

## Drum-focused packs
- **Drum Booth** — Modern, polished electronic drum kits (.adg Drum Racks). House, techno, trap-leaning. Start here for clean modern kits.
- **Drum Boutique** — Acoustic drum kits, organic feel. Use for hip-hop/lo-fi/indie.
- **Drum Essentials** — Bread-and-butter kit library, broad coverage.
- **Drum Synths** — Drum synthesis Racks (no samples, synthesized). Good for techno/electro.
- **Skitter and Step** — Glitchy, broken, granular drum kits. Use for IDM/experimental/breakbeat.
- **Beat Tools** — Pre-built drum loop construction kits with macros.

## Instrument / synthesis packs
- **Wavetable factory presets** — Hundreds of patches across Bass, Lead, Pad, Pluck categories. Start here for any synth need before loading a bare Wavetable.
- **Operator factory presets** — Classic FM patches.
- **Analog factory presets** — Subtractive virtual-analog patches.
- **Tension demo** — Physical-modeling string patches.
- **Voice Box** — Vocal-synthesis-style patches and choirs.
- **Granular Mood** — Granular textures and pads, ambient-friendly.
- **Hybrid Reverb IRs** — Convolution impulses; load via Hybrid Reverb device.

## Sample / loop packs
- **Drone Lab** — Atmospheric drones and textures.
- **Choir** — Vocal ensemble samples.
- **Orchestral** packs (Strings, Brass, Mallets, Woodwinds) — Multi-sampled orchestral instruments.

## How to use this knowledge
When the user asks for a sound class ("punchy house kit", "warm pad", "granular texture"), call listLivePresets with a query mapped to one of these packs. Example: "house drums" → searches across Drum Booth + Drum Essentials.  "ambient pad" → Granular Mood + Wavetable Pad category. Prefer .adg results when picking drum kits — they ship with samples baked in.

## Limitations
- Pack availability depends on the user's Live edition (Intro/Standard/Suite/Lite) and which packs they have installed.
- listLivePresets only sees packs the user has actually downloaded via Live's Packs panel. If a pack is missing, that's a user install issue — surface it cleanly.
