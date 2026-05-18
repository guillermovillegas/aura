---
id: iteration-and-versioning
title: Iteration and versioning
tags: [creative-process, versioning, workflow, file-management]
synonyms: [save as, versioning, file naming, project versions, backup, v2, final final, branch sessions]
intent: creative-process
related: [finishing-vs-perfecting, decision-fatigue-in-mixing, session-handoff-conventions]
spv: []
---

## What producers mean
Iteration is the deliberate act of branching a project into named copies as you make significant changes, so you can return to an earlier state if a new direction fails. Versioning is the naming convention that makes those branches navigable. The producer who saves "Track.als" once and overwrites it 50 times has no history; the producer who saves "Track_v17_FINAL_FINAL_v3.als" has history but no clarity. Both are dysfunctional.

## In practice

**The two-tier system that actually works:**

**Tier 1: working file** — `<song-name>.als`. The current live version. Overwrite freely as you work. This is what you open every session.

**Tier 2: milestone snapshots** — saved on completion of meaningful phases:
- `<song-name>_2026-05-15_sketch.als` — initial 8-bar loop locked
- `<song-name>_2026-05-16_arrangement.als` — full song structure done
- `<song-name>_2026-05-18_rough-mix.als` — first complete mix pass
- `<song-name>_2026-05-20_pre-master.als` — mix locked, ready for master
- `<song-name>_2026-05-22_master.als` — final master bounce session

Use **YYYY-MM-DD** date format — sorts chronologically by default. Use **semantic state names** (sketch, arrangement, rough-mix, pre-master, master), not version numbers. The state name encodes *what stage* this snapshot represents; the date encodes *when* it was reached.

**Branch when:**
- About to try a risky structural change (cutting the second verse, rewriting the drop)
- About to commit to a mixing direction you're not sure about
- Before applying destructive changes (freezing tracks, flattening warped audio)
- At the end of every session, if material progress was made

**Don't branch when:**
- Adjusting a single EQ knob
- Auditioning presets
- Trying minor automation moves
- Every five minutes "just in case" — pollutes the folder

**Live's built-in tooling:**
- **File → Save a Copy** — duplicates the .als under a new name without making the new file the active one. Good for milestone snapshots.
- **File → Save As** — duplicates AND switches to the new file. Good for branching.
- **File → Collect All and Save** — copies external samples into the Project folder, making the project self-contained. Run before milestone snapshots and before sending sessions to collaborators.
- **Lock automation envelopes** (Cmd/Ctrl-click envelope) — prevents accidental edits during creative iteration.

**Backup separately from versioning.** Versioning is for your creative process; backup is for hardware failure. Use Time Machine, Backblaze, or a manual rsync to an external drive nightly. Sessions on a single drive with no backup are one disk failure away from gone.

**The "FINAL_FINAL_v3" pathology** — happens when there's no clear definition of "done" (see `finishing-vs-perfecting`). The cure is not better file names; it's a decision to stop. Once you've labeled a file `_master.als` and bounced it, archive the project and move on. If you reopen and tweak it, name the new file `_master_revision.als` and **bounce again** rather than overwriting the previous master.

**Bounce versioning matters too:**
- `<song-name>_master_v1_2026-05-22.wav` — first master
- `<song-name>_master_v2_2026-05-23.wav` — revision after sleep

Keep bounces in a separate "Bounces" folder inside the project. Distribution-ready masters go in a separate "Delivery" folder with metadata embedded.

## Aura tools
`saveSnapshot(state='rough-mix')` writes a named copy with auto-dated filename. `listSnapshots()` shows version history. The agent should suggest a snapshot before risky structural operations (e.g. before deleting a verse) and refuse to flatten warped audio without saving a snapshot first.

## When to use
Apply versioning discipline on any track you intend to finish. Snapshots are insurance — they cost almost nothing and have prevented countless lost hours when an experiment failed.

## When NOT to use
Don't snapshot every 10 minutes — folder bloat slows down browsing. Snapshots are for milestones and for risky moves, not for routine work. Trust the working file for incremental progress.
