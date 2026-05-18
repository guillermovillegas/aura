---
id: sample-clearance
title: Sample clearance
tags: [business, sampling, copyright, clearance, legal]
synonyms: [clear a sample, sample clearance, copyright, fair use, sampling legally, splice license, royalty-free]
intent: business-knowledge
related: [distribution-and-distros, metadata-and-isrc, splice-integration]
spv: []
---

## What producers mean
Sample clearance is the legal process of obtaining permission to use a recognizable portion of someone else's copyrighted recording in your own track. When a producer asks "do I need to clear this" or "can I sample this song", they're asking about clearance. Uncleared samples in a commercially released track expose the producer to takedowns, lawsuits, and forfeiture of royalties — sometimes 100% of them, plus damages.

## In practice

**Every commercial recording has two copyrights:**
1. **Master recording** — owned by the label or artist who made the recording.
2. **Composition** — owned by the songwriters and their publisher.

To clear a sample you need **both** licenses: one from the master owner (a "master use license"), one from the publisher (a "mechanical license" or "interpolation license" depending on context). Either rightsholder can veto — getting one without the other doesn't clear you.

**Cost ranges (highly variable):**
- Indie / obscure samples: $500-$5,000 flat fee + 10-50% royalty share
- Mid-tier (a known but not iconic record): $5,000-$25,000 + 25-75% royalties
- Iconic samples (James Brown, Beatles, Aretha): $25,000+, often refused outright, or 100% of publishing assigned

**The process:**
1. Identify the rightsholders (Songfile, WhoSampled.com, the label's licensing portal)
2. Reach out with the proposed use: length of sample, context, expected commercial scope
3. Wait. Indie labels respond in weeks; majors take months. Many never respond.
4. Negotiate the fee and royalty split
5. Sign the license agreement before release
6. Provide the cleared sample info to your distributor at upload

**What NOT to sample without clearance:**
- Anything from a major-label artist (RIAA-affiliated)
- Anything iconic (you will be caught — Content ID, MusiXmatch fingerprinting)
- Movie / TV dialog (separate sync clearance required)
- Anything where the original artist is known to be litigious (the Estate of George Clinton, Bridgeport Music)

**Safe sampling sources:**

- **Splice samples and Splice-licensed sample packs** — pre-cleared for use in your productions. The Splice license grants royalty-free commercial use. **You don't credit Splice or pay royalties on tracks built with Splice samples.** This is the producer's lowest-friction path. See `splice-integration`.
- **Loopmasters, Loopcloud, Native Instruments Expansions** — same model, royalty-free with license.
- **Creative Commons** — check the specific CC license. CC0 (public domain) is freest; CC-BY requires attribution; CC-NC blocks commercial use.
- **Public domain recordings** — US recordings before 1923 are public domain (under 2024 rules; updates yearly). **The composition may still be in copyright** even if the recording is public domain.
- **Your own samples** — recording your own vocal chops, foley, hardware sequencer output is always clear.

**Interpolation vs sampling:**
- Sampling = using the actual recorded audio.
- Interpolation = re-recording the same melody / lyric.
Interpolations only require the publishing license (composition), not the master license. This is why so many modern pop songs interpolate older songs — half the negotiation.

**Drum hits** are a gray area. One-shot drum samples (a single 808, a snare) are generally considered uncopyrightable in isolation. But a recognizable drum break (the Amen, Funky Drummer) is sampled audio and **does** require clearance, even if it's just a few seconds.

**Beat tags and producer drops** — leaving "DJ Khaled... we the best music" on a final master is a clearance issue if you don't have rights to the tag. Strip producer tags from final masters unless you own them.

## Aura tools
Aura's `findSample` indexes your local sample folders, including the Splice samples folder (~/Music/Ableton/User Library/Samples/Splice/) — all those are pre-cleared via the Splice license. The agent should flag any sample dragged in from elsewhere as "user-provided, clearance status unknown" and recommend that the producer confirm rights before commercial release.

## When to use
Pursue clearance only when the sample is integral to the song and substitution isn't possible. For most producers, the right move is to either use pre-cleared sample libraries or interpolate (re-record) instead of sampling the original recording.

## When NOT to use
Don't release uncleared samples on streaming platforms hoping no one notices. Content ID catches recognizable samples within days, and uncleared revenue gets routed to the rightsholder automatically — meaning your viral track makes money for someone else.
