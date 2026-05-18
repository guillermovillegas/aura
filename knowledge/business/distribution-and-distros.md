---
id: distribution-and-distros
title: Distribution and distros
tags: [business, distribution, release, streaming]
synonyms: [distrokid, cd baby, awal, tunecore, ditto, amuse, distributor, distro, release music, get on spotify]
intent: business-knowledge
related: [metadata-and-isrc, streaming-loudness-strategy, sync-licensing-basics]
spv: []
---

## What producers mean
A music distributor (a "distro") is the company that delivers your finished master to streaming platforms — Spotify, Apple Music, YouTube Music, Tidal, Amazon, etc. — and collects royalties on your behalf. Independent artists can't upload directly to Spotify; you need a distributor as the middleman. When a producer asks "how do I get my song on Spotify" they're asking about distribution.

## In practice

**The big four for indie producers:**

- **DistroKid** — $22.99/year unlimited uploads (Musician plan), keeps 100% of royalties. Cheapest for prolific releasers. Adds ~10-15% via upsells (Spotify pre-saves, mastering, splits). Fastest delivery (24-48hr). The default for bedroom producers shipping monthly.
- **CD Baby** — $9.95 per single, $29 per album, **one-time fee per release**, keeps 91% of royalties (9% commission). Better for occasional releases. Includes publishing admin and YouTube Content ID.
- **TuneCore** — $14.99/year per single, $29.99/year per album, keeps 100% of royalties but you pay annually per release forever. Expensive for back catalog; good for active hits.
- **AWAL** — application-based, no upfront fee, takes ~15% commission. Real A&R support, marketing, playlist pitching. Only accepts artists they think have commercial potential. Owned by Sony.

**Other notable options:**
- **Amuse** — free tier exists with revenue share; paid tiers competitive with DistroKid. Swedish, big in Europe.
- **Ditto Music** — similar to DistroKid pricing, includes some playlist pitching.
- **UnitedMasters** — strong in hip-hop; offers sync deal pipeline.
- **Symphonic** — for labels and serious indies; takes a cut but offers real marketing.

**What every distro needs from you (metadata):**
- Track title, artist name, featured artists
- Genre and sub-genre
- Release date (most platforms need ≥7 days lead time; 3-4 weeks for editorial playlist consideration)
- Audio file: typically 16-bit or 24-bit WAV, 44.1 kHz, stereo (some accept FLAC). True peak ≤ -1 dBTP recommended.
- Cover art: 3000×3000 px JPG/PNG, sRGB, no transparent backgrounds, no URLs or social handles
- ISRC code (most distros generate this for you — see `metadata-and-isrc`)
- Songwriter and producer credits, splits percentages
- Lyrics (optional but improves discoverability on Apple, Amazon)

**Royalty splits** — if you co-wrote with someone, the distributor distributes mechanical royalties from streaming based on splits you declare upfront. Get the splits in writing **before** the release. DistroKid has a Splits feature; standalone tools include Royalty Exchange and Songtrust for publishing administration.

**Pre-save campaigns** — platforms reward release-day engagement. Tools like Show.co, Linkfire, and DistroKid's HyperFollow create a pre-save link that adds the song to fans' libraries the moment it drops. This drives day-one streams which feeds the algorithm.

**Don't double-distribute.** Uploading the same master via two distros gets you flagged for duplicate content and can pull the track down. Pick one distro per release.

## Aura tools
Aura doesn't distribute — it's a DAW agent. But the agent should remind producers about distribution timing: editorial Spotify playlist pitching closes ~3-4 weeks before release date. Master-bus delivery specs (16-bit 44.1k WAV, -1 dBTP, -14 LUFS for streaming) are enforceable by Aura via `bounceMaster(format='wav-16-44', ceiling=-1, target_lufs=-14)`.

## When to use
Decide on a distro before finalizing the master — different platforms have different audio format requirements and lead times. For first-time releases, DistroKid is the lowest-friction default; for serious campaigns with budget, CD Baby or AWAL offer more support.

## When NOT to use
Don't sign a long-term distribution deal that takes ownership of your masters unless you understand exactly what you're giving up. "Free" distributors that take 50% in perpetuity are not free — they're cheaper than a label but more expensive than DistroKid in the long run.
