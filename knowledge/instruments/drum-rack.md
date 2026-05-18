---
id: drum-rack
title: Drum Rack (multi-pad drum container)
tags: [instrument, drums, rack]
synonyms: [drum-rack, drum-kit, kit, pad-kit, sample-kit, drum-container]
intent: pick-instrument
related: [simpler, sampler, drum-synths, design-percussive-transient]
spv: []
---

## What it is
Drum Rack is a container instrument that hosts up to 128 pads (typically the GM range C1–C8, with 16 visible at a time). Each pad can host any instrument — Simpler, Sampler, Drum Synth, or even nested chains with effects — and has per-pad volume, pan, send levels, choke groups, and MIDI mapping. It's the standard format for drum kits in Live and converts naturally between sample-based and synthesised kits.

## Best for
- Full drum kits — kick, snare, hats, percs, claps mapped across pads
- Layered drums — multiple chains per pad (e.g. punchy sample + sub layer + transient click)
- Choke groups — hi-hat closed cuts open hat, 808 cuts 808 (mono-bass behaviour)
- Hybrid kits combining sampled drums with Drum Synth modules on the same rack
- Quick reorganisation of sliced loops (Slice to New MIDI Track produces a Drum Rack)
- Per-pad routing — sidechain only the kick, send only the snare to reverb

## Worst for
- A single one-shot — just use a Simpler directly, no rack needed
- Tonal multisampled instruments — use Sampler
- Pure synth sound design — use the synth devices directly

## Starting points
From the Drum Rack factory library in Live 12 Suite:
- Acoustic → "Studio Drums", "Vintage Kit", "Brushes" for live-feel kits
- Electronic → "Trap Kit", "House Kit", "Techno Kit", "DnB Breaks"
- Hip-Hop → "Boom Bap", "Lo-Fi Kit", "Modern Trap"
- Pop → "Modern Pop Kit", "Indie Kit"
- 808/909 → genre-classic emulations

## When the user says…
- "Build me a kit", "drum kit" → Drum Rack with appropriate factory preset
- "Layer two kicks", "stack the snare" → Drum Rack pad with multiple chains
- "Choke the open hat with the closed hat" → Drum Rack, both pads same choke group
- "Trap kit", "house kit", "techno kit" → Drum Rack factory preset by genre
- "Sidechain just the kick" → Drum Rack pad → Pedal/Compressor on that chain only
- "Sliced break", "chopped loop kit" → Slice to New MIDI Track → Drum Rack of Simplers

## Agent workflow
1. `createMidiTrack('Drums')`
2. `loadDevice` → `Drum Rack` (or load a factory kit via `listLivePresets`)
3. To replace a pad: load a Simpler/Drum Synth on the pad chain via the rack's chain list
4. `setDeviceParam` for per-pad Volume, Pan, Send A/B
5. Apply kit-level SPV for cohesion (e.g. `lo-fi-character@drums`, `clean-modern@drums`)

## Layering and choke groups
- Layer by adding multiple chains to the same pad: punch (transient sample) + body (tuned sample) + sub (Operator sine). Each chain gets its own envelope and EQ.
- Choke groups (1–16): all pads in the same group cut each other on trigger. Standard uses: closed-hat cuts open-hat; 808 in a choke group so two adjacent 808 notes don't overlap.

## Choosing Drum Rack vs alternatives
- Vs Simpler alone: Drum Rack the moment you have more than one drum sample to play together
- Vs Sampler: Drum Rack for unrelated drum hits per pad; Sampler for melodic multisampled instruments
- Vs Drum Synths: Drum Synths can live on individual Drum Rack pads — Drum Rack is the container, Drum Synth is the per-pad voice
- Practical default: any time the producer says "kit" or "drums", build a Drum Rack
