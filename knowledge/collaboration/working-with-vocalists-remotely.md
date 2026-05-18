---
id: working-with-vocalists-remotely
title: Working with vocalists remotely
tags: [collaboration, vocals, remote, file-handoff]
synonyms: [remote vocalist, topliner, vocal collab, send vocal track, vocal pack, dropbox vocals, splice collab]
intent: collaboration
related: [sending-stems, session-handoff-conventions, vocal-tracking, splice-integration]
spv: []
---

## What producers mean
Most modern collaborations between producers and vocalists happen asynchronously: the producer sends an instrumental, the vocalist records and sends back vocals. When a producer asks "what should I send the topliner" or "what format do I want their vocals back in", they're working through remote vocal collaboration. The conventions are loose across the industry, so getting them explicit upfront prevents two-week back-and-forth over file format.

## In practice

**What to send the vocalist:**

1. **Reference mix as MP3** — 320 kbps, the instrumental as the vocalist will hear it through their phone or laptop while writing. Include a click or count-in if there's any tempo ambiguity. **Lower the production-fill elements** — the vocalist doesn't need every synth riser blasting; they need rhythmic and harmonic skeleton clearly audible.
2. **Instrumental WAV** — 24-bit / 48 kHz, full quality, for when they're actually tracking. Must start from bar 1 with a 4-bar count-in tail at the end so they can extend phrases past the song's last bar.
3. **Tempo, key, and time signature in the filename and a text file:**
   ```
   ProjectName_120BPM_Aminor_4-4_v1.wav
   ```
4. **Lyric sheet** (if you have one) or a structure map:
   ```
   Intro (8 bars)
   Verse 1 (16 bars) — vocals enter bar 9
   Pre-chorus (8 bars)
   Chorus (16 bars)
   Verse 2 (16 bars)
   Chorus (16 bars)
   Bridge (8 bars)
   Final chorus (16 bars)
   Outro (8 bars)
   ```
5. **Reference vocal style notes** — name 1-2 reference artists or specific songs so the vocalist understands the target delivery (intimate vs belted, conversational vs melismatic).

**What to ask back:**

- **Dry vocals only** — no compression, no autotune, no reverb. The producer mixes. Vocalists who deliver heavily processed vocals create more work, not less. Be explicit: "Send the dry takes, no plugins."
- **All takes, comped and uncomped** — the vocalist may comp a "best of" version, but the producer should also receive every full take to do their own comping if needed.
- **WAV format, 24-bit / 48 kHz** — never MP3 for vocals being mixed.
- **Aligned to project start** — vocalists who record in their own session sometimes export "from where my vocal starts." Insist on stems exported from bar 1 of their project, time-aligned to the instrumental you sent.
- **Adlibs / harmonies on separate tracks** if recorded.

**File-handoff platforms:**

- **Dropbox / Google Drive** — most universal. Folder structure: `ProjectName/from-producer/`, `ProjectName/from-vocalist/`, `ProjectName/final/`.
- **Splice Studio** — version control for Live and Logic sessions. The vocalist can open your actual session, record, and push back changes. Free with a Splice account. Best for ongoing collaborations.
- **WeTransfer** — one-shot file transfers, 2 GB free, expires after 7 days. Fine for finals, bad for iteration.
- **Audiomovers Listento** — real-time streaming of your session audio to the vocalist for live feedback during writing sessions.

**Common producer mistakes:**

- Sending a reference mix without a click — vocalist drifts off-tempo
- Sending only a wet mix where the kick and snare are buried — vocalist can't feel the pocket
- Not stating BPM and key — vocalist guesses, ends up in the wrong key
- Sending stems with vocals already in place (when the vocalist is a replacement) — biases their delivery toward imitating the previous version
- Not specifying the deliverable bit depth and sample rate — gets back 44.1 kHz / 16-bit when working at 48/24

**Project-level handoff** — if the collaboration is deep enough that the vocalist will be editing in your session, use a **Live Pack** (.alp) export so all samples travel with the project (see `session-handoff-conventions`).

**Vocal recording quality is the vocalist's problem.** You can't fix a vocal tracked in a closet with phone mic background noise. Set expectations upfront: dynamic mic minimum (SM58 is acceptable), large-diaphragm condenser preferred, treated room or vocal booth or makeshift blanket fort, audio interface (not laptop input), no plugins printed. If the vocalist can't meet that bar, the collaboration won't ship.

## Aura tools
Aura's `exportInstrumental(format='wav-24-48')` mutes all tracks tagged "vocals" or "vox" and renders the rest. `exportReferenceMP3()` creates a 320 kbps reference mix. The agent can also generate the structure map automatically from the arrangement and write a vocalist-brief text file.

## When to use
Apply remote-vocal conventions from the first email. Producers who ad-hoc each collaboration end up renegotiating format with every vocalist. A standing template (instrumental WAV + reference MP3 + structure map + brief) eliminates 80% of friction.

## When NOT to use
Don't impose this workflow on in-person tracking sessions — they're a different mode (interactive comping, immediate feedback) that needs different conventions.
