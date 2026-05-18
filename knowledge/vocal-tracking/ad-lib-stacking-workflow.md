---
id: ad-lib-stacking-workflow
title: Ad-lib stacking workflow
tags: [vocal-tracking, ad-libs, layering, hip-hop]
synonyms: [ad-libs, adlibs, vocal runs, run the adlibs, stack the adlibs, throwaways, vocal flourishes, "yeah", "uh", hype vocals, background hype]
intent: vocal-tracking
related: [comping-takes, double-tracking-conventions, mic-technique]
spv: []
---

## What producers mean
Ad-libs are the secondary vocal flourishes layered around the lead — the "yeahs", "uhs", echoes of the rapped line, the falsetto runs over the chorus, the pitched-up panned "skrt skrt". Stacking ad-libs means recording multiple ad-lib passes, panning them across the stereo field, and processing them differently from the lead so they orbit around it rather than fight with it. The producer says "stack the ad-libs", "give me some hype", or "I need throwaways" when this is what they want.

## How to do it in Live 12 Suite
Track structure first — ad-libs live on **separate tracks** from the lead, not in the same take lanes:

1. Create dedicated tracks: `AdLib L`, `AdLib R`, `AdLib Center`, `AdLib Hype` (or however many layers the song needs). Group them under a track group called `ADLIBS` for shared bussing.
2. Arm each track in turn and record a different pass. **Don't comp ad-libs aggressively** — the imperfection is part of the character. Loose timing and unpolished energy is the sound.
3. Pan: lead center, primary ad-lib double L80/R80, secondary echoes hard L100/R100, low-octave doubles center but tucked.
4. Each ad-lib track gets its own processing — they should sound noticeably different from the lead, not like more leads.

Processing per ad-lib track:
1. **Brighter than lead** for hype ad-libs (high-shelf +4 dB at 8 kHz), or **darker** for low-octave doubles (high-shelf -4 dB at 6 kHz). The contrast is what makes the listener perceive them as a different layer.
2. Heavier compression — 4:1, 5–7 dB GR. Ad-libs need to stay consistently audible at lower fader level than the lead.
3. **Heavier effects**: more reverb send, dotted-eighth delay throws on phrase endings, sometimes pitched up/down a third on a copied lane via clip Warp + Pitch.
4. Sidechain the ad-lib group to the lead vocal — `loadDevice` Compressor on the AdLib group bus, sidechain input set to the lead vocal track, 4–6 dB GR. Ad-libs duck under the lead when it's present, swell when the lead breathes. This is the cleanest way to keep both audible.

Common ad-lib effects:
- **Pitch-up octave doubles** — duplicate the ad-lib clip, set Warp mode Complex Pro, transpose +12, drop fader low (-20 dB), pan opposite.
- **Slap-back delay** — Simple Delay at 80–120 ms, feedback 0, single repeat panned opposite the source.
- **Telephone filter** — EQ Eight high-pass at 500 Hz, low-pass at 3 kHz, on an "echo" ad-lib that calls back the lead phrase.

Aura tools: `createReturnTrack` for shared ad-lib reverb/delay, `loadDevice` and `setDeviceParam` for the per-track processing, `setMixer` for pan and fader. `applySpv` with a stacked-adlib preset if one exists.

## When to use
Hip-hop, trap, pop hooks, anywhere the lead needs hype layers and atmosphere. A great hook is often 60% lead and 40% ad-lib stack working together.

## When NOT to use
Genres built around a single intimate lead voice — folk, jazz, singer-songwriter. Don't ad-lib-stack a ballad bridge that wants space.
