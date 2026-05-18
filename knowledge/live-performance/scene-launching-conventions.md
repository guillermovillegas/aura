---
id: scene-launching-conventions
title: Scene launching conventions for live sets
tags: [live-performance, session-view, scenes, structure]
synonyms: [scenes, scene launch, build the set, performance set, live set, song sections as scenes, master scene row, scene tempo, scene marker]
intent: live-performance
related: [push-3-workflow, follow-actions, set-list-building, midi-mapping-live-use]
spv: []
---

## What producers mean
A scene is a horizontal row in Session View — launching it fires every clip in that row at once. Producers building a performance Set use scenes as song sections (intro, verse, chorus, drop, breakdown, outro) so that hitting a single scene launch transitions the entire arrangement to the next section in tempo. "Scene-locator workflow" means naming scenes so you can navigate the set on stage by reading the label rather than counting rows.

## How to do it in Live 12 Suite
Naming and structure conventions:

1. **Name every scene** — right-click the scene number → Rename, or hit Cmd+R with the scene selected. Use section labels: `01 INTRO`, `02 VERSE 1`, `03 PRE`, `04 DROP`, `05 BREAK`, `06 DROP 2`, `07 OUTRO`. The leading number keeps them sortable.
2. **Tempo and time-signature markers** — a scene name can encode tempo (`04 DROP @ 128`) and Live will switch global tempo when the scene launches. Same for time signature (`05 BREAK 6/8`). This is huge for multi-tempo sets.
3. **Color-code scenes** by section type — drops red, breakdowns blue, verses neutral. The Push grid and the screen both honor the color.
4. **Master row** — the rightmost column (Scene Launch column) is your master trigger. On Push 3 it's the right-edge column of pads.

Building the scenes:
1. For each section of the song, drop the clips that should play during that section into the same horizontal row. Empty cells mean "stop that track when this scene launches" only if you set the empty-slot behavior to Stop — otherwise empty cells leave previously playing clips running.
2. **Global Quantize** at the top of Live should be set to **1 bar** for clean section transitions. Set to none only for free-form pad triggers.
3. Use **Stop All Clips** on the scene if a section needs silence — actually drop "stop clip" buttons (the small squares) into otherwise-empty cells to force-stop tracks on launch.

Performance flow:
- **Linear set** — hit each scene in order with the bottom-right Scene Launch button. Predictable, rehearsable.
- **Jump set** — pre-map MIDI controller pads to specific scenes so you can jump out of order. Combine with Follow Actions for in-section variation.
- **Locked tempo set** — disable per-scene tempo so the set runs at one tempo throughout.

Scene-locator workflow on stage:
1. Resize the Session View so scene names are readable from playing distance.
2. The currently playing scene is highlighted. The Next Scene indicator shows the queued scene — keep an eye on it under stage lights.
3. Tag transition scenes with a symbol (`>> DROP 2`) so they stand out visually.

Aura tools: `launchScene(sceneIndex)` for the trigger, `renameScene` (if exposed via the MCP) for the labeling pass, `setTempo` if managing tempo independently from scene tempo markers.

## When to use
Any performance Set in Session View, livestreams running off Live, hybrid DJ-style sets where sections are pre-arranged, jam sessions where structure matters.

## When NOT to use
Linear studio arrangements built in Arrangement View — scenes are a Session View concept. Don't try to build a fully composed song in scenes if you never plan to perform it; the Arrangement view is faster for that.
