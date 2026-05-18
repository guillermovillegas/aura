---
id: session-handoff-conventions
title: Session handoff conventions
tags: [collaboration, session, handoff, live-pack, project-file]
synonyms: [send session, live pack, live set, alp, als, collect all and save, project handoff, missing samples]
intent: collaboration
related: [sending-stems, working-with-vocalists-remotely, splice-integration]
spv: []
---

## What producers mean
Handing off an entire session — not just stems — lets a collaborator open the actual project, see your routing, edit your MIDI, and continue your work in Live. Done badly it's a nightmare of missing samples and "Media files not found" dialogs; done correctly it's a 5-minute drag-and-drop. When a collaborator says "samples are missing," it's a handoff convention problem.

## In practice

**Live Set (.als) vs Live Pack (.alp):**

- **Live Set (.als)** — your project file. It references external samples by path. If your collaborator doesn't have the same samples in the same locations, those samples appear as "Media files not found." The .als alone is **not** portable.
- **Live Pack (.alp)** — a compressed bundle containing the .als plus all samples it references, plus any included Live Lessons. Double-click to install. This **is** portable.

For handoff: always send an .alp, never a raw .als, unless the collaborator already has the entire sample set you used.

**Collect All and Save first.** Before exporting, run **File → Collect All and Save** with the right options:

- **Files from User Library** — Yes
- **Files from Factory Packs** — No (the collaborator already has factory content if they have Live Suite; including it bloats the pack)
- **Files from Project Folder** — Always Yes (already there)
- **Other files** — Yes (catches Splice samples, custom packs, anything outside Factory)

This copies external samples *into* the project folder. The project folder becomes self-contained.

**Then export as Live Pack:** **File → Manage Files → Manage Project → Pack**. Live builds an .alp from the project folder. Send the .alp.

**The "removed external sample" warning.** Live shows this when you've moved or deleted a sample after dropping it into a project. If you see this warning **at handoff time**, the recipient will see "Media files not found." Fix it before exporting:
- Right-click the warning → "Locate Sample" → point Live to the file
- Or replace the sample with a substitute and re-save

**What does NOT travel automatically:**
- Third-party plugins (the recipient must have the same VSTs / AUs installed). State this in the handoff: "Uses Serum (Xfer), FabFilter Pro-Q 3, Valhalla VintageVerb."
- Max for Live devices that aren't included with Suite — bundle the .amxd files separately
- Hardware integration setups (External Instrument routings need the recipient's hardware MIDI/audio config)
- Push templates and controller mappings

**For Splice-tracked samples specifically:** Splice samples downloaded via the Splice integration live in `~/Music/Ableton/User Library/Samples/Splice/` by default. Collect All and Save copies them into the project folder, so the recipient doesn't need a Splice account to open the session. **However**, if the original Splice license requires per-user attribution, document the sample IDs (Splice provides these) so the recipient can credit correctly.

**Sample rate matters.** Live can play back samples at any rate, but mismatches between the project sample rate and individual sample rates cause real-time resampling. Convert all samples to the project sample rate before final handoff for predictable behavior.

**Frozen vs flattened tracks:**
- **Frozen** — Live caches the audio of an instrument track to disk; the recipient sees the frozen audio plus the original MIDI and devices. They can unfreeze if they have your plugins.
- **Flattened** — destroys the MIDI and devices, replaces them with audio. Smaller file, but the recipient can't edit. Flatten only when the source material can never need editing again.

For collaboration: **freeze, don't flatten**. Preserves editability.

**Naming conventions for the handoff folder:**
```
ProjectName_2026-05-22_handoff/
  ProjectName.alp
  Stems/             (optional: pre-bounced stems as fallback)
  Reference/         (rough mix MP3, reference tracks)
  Notes.txt          (BPM, key, plugin list, what you want them to do)
```

**Version stamping in the .als filename** — when sending iterations back and forth, embed who-saved-what:
```
Track_v3_producer-mix_2026-05-22.als
Track_v3_vocalist-edits_2026-05-23.als
Track_v4_producer-revisions_2026-05-24.als
```

## Aura tools
Aura's `packForHandoff(includeStems=true, includePlugins=false)` runs Collect All and Save, exports the .alp, generates the notes.txt with plugin and sample-rate inventory, and zips the folder. The agent should refuse to "send the session" without running Collect All and Save first — the most common producer mistake.

## When to use
Use full session handoff when a collaborator needs to *edit* your work, not just *hear* it. For vocalists who only need to record over your instrumental, stems + a reference are enough. For mix engineers, mastering engineers, or co-producers, send the full session.

## When NOT to use
Don't send full sessions to people who don't use Live — they can't open the .als. For Logic, Pro Tools, FL Studio collaborators, deliver stems instead (see `sending-stems`).
