---
id: metadata-and-isrc
title: Metadata and ISRC
tags: [business, metadata, isrc, iswc, royalties]
synonyms: [isrc, iswc, song metadata, songwriter credit, royalty splits, publishing, track id, upc]
intent: business-knowledge
related: [distribution-and-distros, sync-licensing-basics, sample-clearance]
spv: []
---

## What producers mean
Metadata is the structured information **about** a recording — who made it, who wrote it, who owns it, what genre, what release date. Streaming services use metadata to route royalties, populate credits, surface songs in search, and feed the algorithm. Sloppy metadata costs producers real money. When a track shows up unattributed or royalties go to "Unknown Artist", it's a metadata problem.

## In practice

**ISRC (International Standard Recording Code)** — a unique 12-character code for a specific recording. Format: country code (2) + registrant (3) + year (2) + designation (5). Example: `US-S1Z-25-12345`. Every individual recording of a song gets its own ISRC — a remix needs a new ISRC; a remaster needs a new ISRC. The same song re-recorded acoustically gets a new ISRC. **The ISRC follows the audio, not the composition.**

Most distributors (DistroKid, CD Baby, TuneCore) generate ISRCs automatically. You can also register as an ISRC manager yourself via the RIAA (US) or your country's national agency for ~$95/year and a registrant code, which lets you generate codes in bulk for your own catalog.

**ISWC (International Standard Musical Work Code)** — a unique code for a **composition** (the song as written), regardless of who recorded it. Issued by your PRO (ASCAP, BMI, SESAC in the US; PRS in UK; SOCAN in Canada). The ISWC follows the songwriting; ten cover versions all share one ISWC.

So: one composition (ISWC) → many recordings (ISRC). A producer who writes and self-records needs both.

**UPC (Universal Product Code)** — identifies a **release** (single, EP, album), not an individual track. Distributors generate these too.

**Songwriter splits** are the percentages each contributor owns of the composition. Standard convention: melody + lyrics typically counts for 50%, "tracks / production" for 50% — but this is **negotiable and should be in writing before recording**. Verbal agreements after a hit drops are the source of most music-industry lawsuits.

Producers commonly take 20-50% of the songwriting split when they contribute melodically, plus producer fees and points (recording royalty %). Top-line writers, lyricists, and featured artists each get their share.

**Publishing administration** — your PRO collects performance royalties (radio, streaming pay-per-stream, sync placements) but not mechanical royalties globally. To collect mechanicals worldwide and sync royalties efficiently you typically also need a publishing admin (Songtrust ~$100 one-time + 15%, Sentric, CD Baby Pro). The Mechanical Licensing Collective (MLC) handles US mechanicals.

**Metadata fields producers should fill correctly:**

- **Primary artist** — exactly as your project name appears across releases (do not abbreviate "feat." as "ft." inconsistently)
- **Featured artists** — every credited collaborator
- **Songwriters** — full legal names of all writers
- **Producer** — credited per-track
- **Composer** vs **Lyricist** vs **Arranger** — distinct fields some platforms request
- **Publisher** — your own publishing entity or "Copyright Control" if self-published
- **Release year** of the recording
- **Original release year** if it's a reissue or re-record
- **Explicit / clean** flag — affects which playlists you're eligible for
- **Genre / sub-genre** — affects discovery; lean toward the most specific accurate tag
- **Language** of lyrics

**Why metadata matters for streaming:**
1. Search and discovery — typos in artist name fragment your catalog across "you" and "y0u"
2. Editorial pitching — Spotify for Artists pulls metadata; bad metadata weakens the pitch
3. Royalty routing — wrong songwriter splits mean money goes to the wrong human
4. Credits display — Apple Music, Tidal, and Songkick scrape credits from metadata; missing producer credits are missing portfolio pieces

## Aura tools
Aura's `exportMaster(metadata={...})` embeds basic ID3 / BWF metadata in the bounced WAV: title, artist, songwriter, ISRC, year. Most distributors will read embedded ISRCs from the WAV if present; otherwise they generate one. Use `bounceMaster(metadata.isrc='US-AAA-25-00001')` only if you have a registered code.

## When to use
Fill metadata carefully **before** delivering masters to a distributor. Audit splits before the release date — change-of-splits after the fact is contentious and sometimes impossible without re-uploading.

## When NOT to use
Don't invent fake ISRCs (e.g. all zeros, or a code from another release). Streaming services validate against the global ISRC database and rejection delays release. Let the distributor generate one if you're not registered.
