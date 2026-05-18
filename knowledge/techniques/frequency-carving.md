---
id: frequency-carving
title: Frequency carving (kick vs bass)
tags: [technique, eq, low-end, mixing]
synonyms: [carving, EQ carving, complementary EQ, frequency slotting, kick-bass EQ, low-end split, make room with EQ]
intent: apply-technique
related: [sidechain-compression, mid-side-eq, fat-bass-weight, tight-controlled-bass]
spv: [tight@low-end, defined@kick, clean@bass]
---

## What producers mean
"Carve out a spot for the kick" or "EQ the bass and kick around each other" means using complementary EQ moves so the two elements don't fight in the same frequency range. Kick gets its space (usually 50-80 Hz) and bass gets its space (often around 100-200 Hz), and each is cut where the other dominates. The mix feels tight and defined instead of muddy and pumpy.

## How it works
Two sounds occupying the same frequency mask each other — the louder one wins, the other disappears or becomes unfocused. By identifying each element's "home" frequency and cutting that range from the competing element, you create separation. Cuts beat boosts because they don't add level/energy.

## How to do it in Live 12 Suite
1. Solo kick + bass together. Identify each one's fundamental:
   - Use **Spectrum** (Live's analyzer) to find peaks. A typical kick fundamental sits 50-80 Hz; a typical bass sits 60-120 Hz depending on the note.
2. Decide who owns what:
   - **Kick owns the sub** (50-80 Hz). Use **EQ Eight** on the **bass** with a bell or shelf **cut of 3-6 dB at the kick's fundamental**.
   - **Bass owns the low-mid weight** (100-200 Hz). On the **kick**, cut 2-4 dB in that range so the bass body shines through.
3. High-pass the kick around 30-40 Hz (kill subsonic rumble) and the bass around 30-50 Hz (kill DC and rumble below the lowest note).
4. Optional: a small mutual cut at 250-400 Hz on both kills box/mud.
5. A/B with bypass to make sure each cut actually improves clarity — sometimes a cut just makes things thinner.
6. Use **loadDevice** to insert EQ Eight on each track and **setDeviceParam** to set the frequency, gain, and Q of each band.

Combine with **sidechain-compression** when even careful carving leaves residual overlap — they're complementary, not competing techniques.

## When to use
Any mix where kick and bass share low-end real estate (every mix with a kick and a bass, basically). Also applies to any two elements fighting in any range — vocal + lead synth, snare + clap, hat + cymbal.

## When NOT to use
Sparse arrangements where there's no actual conflict — don't carve out a hole that nothing else is filling. Single-element tracks (mastering passes generally don't need element-vs-element carving).

## Common mistakes
- Both elements cut in the same range → low end disappears entirely.
- Carving with very narrow Q's at the exact fundamental → makes the source sound hollow when its note changes (bass plays many notes; the fundamental moves).
- Forgetting that the kick fundamental is fixed but the bass fundamental moves with the note — use wider bells, not surgical notches.
- Carving instead of choosing — sometimes the right answer is "the bass is wrong for this kick; replace one of them" rather than EQ gymnastics.
