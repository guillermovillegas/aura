---
id: circle-of-fifths
title: Circle of fifths
tags: [theory, key, modulation, harmony]
synonyms: [circle of fifths, key change, related keys, modulation, key signature wheel, camelot]
intent: music-theory
related: [keys-and-modes, chord-functions, borrowed-chords-and-modal-interchange]
spv: []
---

## What producers mean
The circle of fifths is a diagram arranging the 12 keys around a clock face by ascending perfect fifths: C at the top (no sharps/flats), then G (1 sharp), D (2 sharps), A (3 sharps), and so on clockwise to F# / Gb at the bottom; counterclockwise gives the flat keys (F, Bb, Eb, etc.). When a producer asks "what key can I change to without it sounding weird" or "what's the relative minor of D", the circle is the answer. It's the navigation map for harmony.

## In practice

**Adjacent keys share six of seven notes.** C major and G major differ by one note (F vs F#). C major and D major differ by two. So moving to an adjacent key on the circle is the smoothest possible modulation — only one accidental changes.

**Relative minor / major** — each major key has a relative minor sharing all the same notes, located three positions counterclockwise on the inner ring: C major / A minor, G major / E minor, D major / B minor, etc. Switching between a key and its relative minor isn't a key change at all — it's the same notes, different tonic.

**Practical modulation moves** (from the songwriter's toolkit):

- **Up a fifth** (C → G) — brightens. The new key is one step clockwise. Used in classical, pop bridges, gospel.
- **Down a fifth** (C → F) — relaxes. Counterclockwise.
- **Up a half step** (C → C#) — the "truck-driver modulation". Cheesy but effective in pop choruses (final chorus key bump). Adds energy without smoothness.
- **Up a minor third** (C → Eb) — common in modern pop and film score, sounds heroic. Bowie "Space Oddity" final chorus.
- **To the relative minor / major** — no modulation feel, just a shift of emphasis.

**Chord relationships within a key** — the diatonic chords of C major (C, Dm, Em, F, G, Am, Bdim) cluster on the circle: F (subdominant) one step counterclockwise, G (dominant) one step clockwise, with Am (relative minor) and Dm and Em sitting nearby on the inner ring. The dominant-tonic-subdominant trio is **always** three adjacent positions. This is why I-IV-V works in every key — the geometry is identical.

**ii-V-I motion** traces the circle counterclockwise: in C major, Dm (ii) → G (V) → C (I) is three positions counterclockwise per chord. This is why jazz musicians "play the changes" — they're literally walking the circle.

**DJ harmonic mixing** uses a relabeled version called **Camelot Wheel**: numbers 1A through 12A for minor keys and 1B through 12B for major. Camelot-adjacent keys (e.g. 8A → 9A or 8A → 8B) mix without clashing. See `key-matching` in dj-mixing for practical use. Aura's `findSample` and `setKey` use standard music notation, not Camelot — but the underlying relationships are identical.

**Live 12 limitation** — Live does not display a circle of fifths or Camelot wheel UI. The agent must explain key relationships textually. For harmonic-mixing workflows, the producer typically uses Mixed In Key or rekordbox to label files, then imports the labels.

## Aura tools
`setKey(tonic, mode)` writes the project's key. There is no native "modulate" tool — to change keys mid-song, write a transition (typically a dominant chord of the new key) and call `setKey()` at the new arrangement marker. `findSample(key='G major')` filters samples by tonal compatibility; the agent can recommend Camelot-neighbor keys when an exact match isn't available.

## When to use
Reach for the circle when planning modulations, choosing related keys for a sample pack search, or explaining to a producer why their bridge in a "random" key actually sounds correct. Also useful for selecting which secondary dominant to use — V/V is two positions clockwise from the tonic.

## When NOT to use
Don't impose modulation on a song that doesn't need it. Most modern pop and EDM stays in one key the entire track and that's a feature, not a flaw. The circle is a tool for when the producer specifically wants harmonic movement.
