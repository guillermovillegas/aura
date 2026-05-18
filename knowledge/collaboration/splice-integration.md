---
id: splice-integration
title: Splice integration
tags: [collaboration, splice, samples, browser, live-12]
synonyms: [splice, splice browser, splice samples, drag from splice, splice in live, integrated splice, sample subscription]
intent: collaboration
related: [sample-clearance, session-handoff-conventions, sending-stems]
spv: []
---

## What producers mean
Splice is the dominant sample subscription service. Producers download royalty-free, pre-cleared samples from a catalog of millions. Live 12.3+ ships with **integrated Splice browsing**: the Splice tab appears in Live's Browser, you sign in once, and you can audition, download, and drag samples directly into your project without leaving Live. Before 12.3, producers used the standalone Splice desktop app and dragged files manually. The integration removes that friction.

## In practice

**Setup (one-time):**

1. Open Live 12.3+ Browser → Splice tab in the sidebar.
2. Sign in with your Splice account. The integration uses your existing subscription credits.
3. Confirm the **download path**. Live defaults to `~/Music/Ableton/User Library/Samples/Splice/` on macOS, `Documents\Ableton\User Library\Samples\Splice\` on Windows.

**Daily workflow:**

- Search the Splice tab by keyword, tag, BPM, key, instrument, or genre. Filters are the same as the web Splice browser.
- Click a sample to audition. Live syncs the preview tempo to your project tempo and pitch-locks to the project key if "Sync" / "Key" toggles are on (similar to how Live previews local samples).
- Drag the sample directly onto an audio track, into a Drum Rack pad, or into a Simpler / Sampler.
- Splice deducts one credit and downloads the file to your local Splice folder in the background.

**The Splice folder is auto-indexed by Aura's `findSample`.** Anything downloaded via the Splice integration lands in the default Splice path, which Aura's sample indexer watches. This means:
- `findSample('warm 808 trap')` returns results from your downloaded Splice samples alongside other local sample folders
- New Splice downloads appear in `findSample` results within seconds of completion (mtime watch)
- You don't need to manually add the Splice folder to Aura's index — it's a default watch path

This is the killer combination: Splice provides the catalog, Live 12 provides integrated browsing, Aura provides natural-language search across what you've collected.

**Drum Rack / Simpler integration:**

- Drag a Splice one-shot onto a Drum Rack pad → it loads into a Simpler on that pad, mapped to the pad's MIDI note.
- Drag a Splice loop onto a Simpler in Slice mode → automatic transient-based slicing, each slice mapped to ascending MIDI notes for playable chops.
- Drag a Splice melodic loop onto an audio track with Warp on → tempo-locks to your project automatically.

**Rights and clearance:** every sample in Splice's catalog is pre-cleared for commercial use under the Splice license. **You do not pay royalties on tracks built with Splice samples, and you do not credit Splice or the original sound designer**, with rare exceptions for "1-Click Master" or "Sample Skills" packs that have unique terms. See `sample-clearance`.

**Session handoff with Splice samples:** when you collaborate on a track using Splice samples, run **Collect All and Save** before exporting the Live Pack (see `session-handoff-conventions`). This copies the Splice samples *into* the project folder, so the recipient doesn't need a Splice account or to redownload anything. The recipient inherits the same per-use license from the original Splice download.

**Subscription credit economics:** Splice subscriptions are credit-based (typically 100-400 credits/month depending on tier). One credit per sample download. Unused credits roll over up to a cap. **Don't hoard credits** — the value is in *using* samples, not collecting them. Producers who download 50 samples per session and use 2 are wasting subscription value.

**Splice limitations:**
- Integration requires an active Splice subscription; the Browser tab exists in Live 12.3+ but is non-functional without subscription credits.
- Offline use: samples already downloaded work fine offline; new browsing requires internet.
- Splice's web "Skills" and "Sounds" plugin products are separate from the sample subscription and have their own licenses.

**Aura-specific behaviors:**

- `findSample('trap kick punchy 808')` searches Splice-downloaded samples + other indexed folders, returning the best match by descriptor.
- If a downloaded Splice sample's metadata (BPM, key) is present (Splice embeds these in filenames), `findSample` can filter by BPM and key.
- After dragging a Splice sample into a session, the agent can run `tagSample(category='kick', genre='trap')` to enrich the local index for future searches.

## Aura tools
The Splice folder is on the default watch list — no setup needed. `downloadFromSplice` is **not** an Aura tool (Splice's API doesn't expose download to third parties in this way); the producer initiates the download via Live's Splice tab, and Aura picks up the new file automatically. `findSample` is the primary surface — say "find me a warm pluck loop at 120 BPM" and Aura searches everything indexed including Splice.

## When to use
Use Splice integration for any session that needs a quick vibe anchor, a specific drum hit you don't have, or melodic content you don't want to design from scratch. The Live 12 integration removes context-switching that used to cost 5-10 minutes per sample search.

## When NOT to use
Don't lean on Splice for foundational identity elements — if every kick, snare, and lead loop on your track comes from Splice, your sonic identity blurs into "Splice 2026." Use Splice for filler and texture; design or curate the signature elements yourself. Also, Splice samples are findable via reverse-search tools — if you're pursuing exclusivity (sync, label release with originality clauses), confirm Splice use is allowed.
