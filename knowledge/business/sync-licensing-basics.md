---
id: sync-licensing-basics
title: Sync licensing basics
tags: [business, sync, licensing, placement, film, tv]
synonyms: [sync, sync placement, music supervisor, film placement, tv placement, sync deal, library music]
intent: business-knowledge
related: [metadata-and-isrc, sample-clearance, distribution-and-distros]
spv: []
---

## What producers mean
Sync licensing is when a film, TV show, ad, video game, trailer, YouTube video, or branded content **synchronizes** music to picture. The placement requires both a master use license (from whoever owns the recording) and a sync license (from the publisher / songwriter). For indie producers, sync is one of the most lucrative revenue streams per minute of music — a single national TV ad placement can pay $5,000-$50,000 upfront plus performance royalties.

## In practice

**Where sync placements come from:**

1. **Music supervisors** — the gatekeepers. They curate music for films, shows, ads. Approach via:
   - Direct outreach (rare to succeed; supervisors get thousands of pitches)
   - Sync agencies (Marmoset, Position Music, Pusher, Audiosocket, Songtradr)
   - Sync libraries (Musicbed, Artlist, Epidemic Sound — note: Epidemic owns the music outright, no royalties to you on the back end)
   - Sync agents and managers

2. **Trailer houses** — separate ecosystem. Companies like Two Steps From Hell, Audiomachine commission epic, hybrid orchestral cues specifically for trailers.

3. **Production music libraries** — you submit tracks; the library pitches them; revenue split typically 50/50 publisher / writer. Examples: Extreme Music, Universal Production Music, APM.

4. **Self-pitching** — for indie artists with a clear story or distinctive sound, supervisors do sometimes find you via Spotify, NPR Tiny Desk, or Instagram. Easier in indie film / podcast space than network TV.

**What supervisors look for:**
- **Clean rights** — one writer or pre-cleared splits. A song with five co-writers across three publishers is too expensive to clear under deadline.
- **Instrumental version available** — for dialogue scenes the supervisor needs the vocal stem removed. Always deliver an instrumental alongside the master.
- **No uncleared samples** — see `sample-clearance`. Sync deals trigger lawsuits if uncleared.
- **Strong opening 15-30 seconds** — supervisors audition by playing the first 30 seconds. If the hook hasn't landed by 0:20, the song's out.
- **Edited "TV cuts"** — 30-second and 60-second versions edited to land the hook at specific moments. Some libraries require these.
- **Mood / texture clarity** — sync libraries categorize by mood (uplifting, brooding, tense). Tracks that don't fit a clean category are hard to pitch.

**Sync-friendly arrangement tips:**
- Lead with the hook in the first 15 seconds.
- Reserve a moment of dynamic space (a breakdown) so dialogue can sit cleanly.
- Avoid lyrics that explicitly name brands, profanity, or controversial topics — limits placement scope. Have a "clean" version available.
- Don't end on a fade — supervisors prefer a definite ending so the cue can land on a beat.

**The deal structure:**
- **Sync fee** — upfront, paid by the licensee. Indie film: $250-$2,000. National TV ad: $10,000-$100,000+. Major film: $20,000-$500,000.
- **Master use fee** — paid to whoever owns the recording (usually the artist or label).
- **Back-end performance royalties** — collected via your PRO (ASCAP, BMI, etc.) every time the placement airs. A network TV use can pay $1,000+/year for years.
- **MFN clause (Most Favored Nations)** — common; ensures all rightsholders get equal terms.

**Common producer mistakes:**
- Signing exclusive sync deals with low-paying libraries (Epidemic-style) before understanding the trade-off (your song earns no streaming royalties under their model)
- Not registering the song with a PRO before placement — back-end royalties disappear
- No instrumental version available when supervisor asks
- Producer tags / DJ drops in the master (need a clean version)

## Aura tools
Aura can render sync-ready deliverables: `bounceMaster(version='instrumental')` mutes the vocal track group, `bounceMaster(version='tv-cut-30')` renders a 30-second edit. Always export 24-bit / 48 kHz WAV for sync (broadcast standard) in addition to the 16-bit / 44.1 kHz streaming master.

## When to use
Pursue sync when you have a clean rights stack, a versatile catalog with clear mood categories, and patience — placements often take months from pitch to air. Sync libraries are the lowest-friction entry point for producers without industry connections.

## When NOT to use
Don't optimize a song specifically for sync at the expense of its identity — supervisors can smell library-built tracks, and they often lose out to artist-driven songs with character. Make the song you want to make, then deliver sync-ready stems.
