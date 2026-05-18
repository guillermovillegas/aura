---
id: comping-takes
title: Comping vocal takes
tags: [vocal-tracking, editing, takes, comp]
synonyms: [comp the vocal, comping, take lanes, best take, stitch the takes, composite vocal, pick the best phrases, the keeper take]
intent: vocal-tracking
related: [mic-technique, vocal-cleanup-breaths-clicks, double-tracking-conventions]
spv: []
---

## What producers mean
Comping means recording several full passes of a vocal and assembling a single composite "keeper" take from the best moments of each. The producer might say "comp the chorus", "take three has the better second line", or "stitch the best phrases together". The goal is a take that sounds like a single inspired performance even though it's actually a chorus from take 4, a pre-chorus from take 2, and an ad-lib from take 7.

## How to do it in Live 12 Suite
Live 12 introduced **Take Lanes** specifically for this workflow — earlier versions forced producers to manage takes as stacked tracks, which was painful. Take Lanes treat each pass as a sub-lane of the same audio track and let you pick winning regions with razor splits.

1. Arm the vocal track and set the clip view to **Take Lanes** (right-click the track header → Show Take Lanes, or press the take-lanes toggle in Arrangement view).
2. Record passes back-to-back in **loop record** over the section. Each pass lands in its own take lane automatically. Don't stop between takes — momentum matters.
3. After 4–8 passes, listen down with all but one lane muted. Mark the strongest full pass as the "spine" — typically the take with the best energy and pitch on the most words.
4. Split the spine at phrase boundaries (Cmd+E on each downbeat or breath gap). Then audition the same region from other lanes and promote whichever region wins by clicking it in the lane — the active region for that timeline range becomes the playing audio.
5. Crossfade the splice points (Cmd+Option+F on a selection across two regions) with 5–20 ms fades so the transitions are inaudible. Crossfade across silences or sustained vowels — never across hard consonants.
6. Punch fixes if no take has a usable version of a word — record a punch-in to a fresh take lane with the singer matching mic position and energy.
7. Once comped, **consolidate** (Cmd+J) the active comp to a single clean clip on the main lane so downstream processing acts on one continuous audio file, not a stitched chain.

Aura tools: `armTrack` and `launchClip` to roll loop-record, plus suggestions on splice points. There's no MCP tool that picks the best take for the producer — Live can't judge a performance, and Aura shouldn't pretend it can.

## When to use
Any lead vocal that's going on a serious release. Rappers often comp at the verse level; pop singers comp at the phrase level. Even a confident one-take performer benefits from a safety comp so you can swap a flat note for a sharper one.

## When NOT to use
Live performance captures, demos meant to keep a single-take vibe, or vocals where the goal is the imperfection (folk, lo-fi). Don't comp at the syllable level on natural genres — the seams start to show as stuttery micro-edits.
