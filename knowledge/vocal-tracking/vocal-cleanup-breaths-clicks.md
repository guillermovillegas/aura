---
id: vocal-cleanup-breaths-clicks
title: Vocal cleanup — breaths, clicks, mouth noise
tags: [vocal-tracking, editing, cleanup, noise]
synonyms: [clean the vocal, mouth noise, lip smack, breath control, clip gain breaths, gate breaths, clicks and pops, plosive cleanup, edit out the breath, denoise]
intent: vocal-tracking
related: [comping-takes, mic-technique, recorded-de-essing]
spv: []
---

## What producers mean
Cleanup is the unglamorous editing pass between comping and mixing — pulling down loud breaths, silencing mouth clicks between phrases, taming plosives the pop filter missed, and removing any background room noise that crept in. The producer says "the breaths are killing me", "there's a click before the second line", or "clean it up before the chain". Done well, the listener never notices the singer breathing; done poorly, the vocal sounds machine-edited.

## How to do it in Live 12 Suite
There are three escalating tools, used in order of subtlety:

1. **Clip-gain edits** (most natural, most work). Split the clip at the start and end of each breath (Cmd+E). Lower the breath segments by 6–12 dB using the clip-gain handle in the clip view — drag the top middle of the clip down. For mouth clicks between words, split tighter and drop those segments to silence or -inf, then fade in/out 5–10 ms so the cut isn't audible.

2. **Spectral editing in Simpler/Sampler** (for stubborn clicks). Live has no native spectral editor like iZotope RX. Workaround: load the offending region into **Simpler**, find the click frequency by ear, and EQ-notch it on a duplicate. For most sessions, this isn't worth the time — clip-gain to silence is faster.

3. **Gate as a fallback** — `loadDevice` Gate, threshold around -45 dB, attack 1 ms, hold 10 ms, release 80 ms. This auto-silences gaps but will breathe unnaturally if the threshold is misjudged. Always prefer manual clip-gain editing on a serious release; gates are for fast turnaround on demos.

Plosive cleanup (the "B" or "P" that thumped the diaphragm):
1. Split the clip just before the plosive transient.
2. Apply a steep **high-pass on the plosive segment only** — duplicate the clip onto a return-style chain isn't ideal; better is to clip-gain that single segment down 4–6 dB and let an EQ Eight high-pass at 100 Hz handle the boom.
3. Or use **EQ Eight on a duplicate lane** that only plays during the plosive, automating Bypass on/off — clunky but works.

Recommended order during the cleanup pass:
1. Listen at moderate volume from start to finish.
2. Mark every breath, click, plosive, and room-noise tail with a locator.
3. Sweep through with Cmd+E splits at each mark.
4. Clip-gain edits first (breaths and noise tails).
5. Silence-with-fades for clicks.
6. Plosive surgery last.
7. **Consolidate** the cleaned-up region (Cmd+J) so downstream processing sees one continuous file.

Aura tools: `loadDevice` for Gate when speed matters; otherwise this is hand-editing the producer drives. Aura can suggest splice points but shouldn't pretend it has spectral-edit capability when Live doesn't.

## When to use
Every serious lead vocal, especially close-mic'd intimate takes where breaths and mouth noise are most audible.

## When NOT to use
Don't surgically remove every breath — some are part of the performance and pulling all of them feels unnatural. Aim for "controlled" not "absent". Skip cleanup on live performance recordings where bleed and breath are part of the room.
