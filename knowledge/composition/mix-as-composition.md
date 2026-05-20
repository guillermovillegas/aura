---
id: mix-as-composition
title: Mix as composition — when EQ is the wrong answer
tags: [composition, mix, arrangement, problem-solving]
synonyms: [arrangement-before-mix, rearrange-dont-eq, mix-problem-is-arrangement-problem]
intent: shape-composition
related: [register-stacking, negative-space-as-content, layering-when-to-stop, mix-problems-readme]
spv: []
source_channel: "Mr. Bill (via Pyramind)"
source_video_url: "https://www.youtube.com/watch?v=8eTZAyIQ3zg"
source_video_title: "Make Your Mix Louder With This Arrangement Technique"
---

# Mix as composition

## What this principle teaches

Many problems that look like mix problems are actually arrangement
problems. "The bass and kick are clashing" is rarely solvable with EQ
when both elements occupy the same fundamental. The solvable version of
the same problem is "the bass and kick are hitting on the same beats" —
that's a composition decision, fixed by rewriting the bass to play
between kicks rather than over them.

Other examples of the same pattern:

- "The lead is buried" -> the lead and pad share a frequency band; mute
  the pad in the lead's bar.
- "The mix is muddy" -> too many elements playing in the 200-400 Hz band
  simultaneously; thin the arrangement, don't notch each track.
- "The vocal isn't sitting" -> the verse instrumental has too much
  presence in the 1-3 kHz band; high-shelf-cut the instrumental, or
  rearrange to a sparser verse.

The triage rule: when adding a mix move, first ask whether removing or
rescheduling an element would solve the same problem. The arrangement
fix is almost always more durable than the EQ fix.

## When to use

- Any time the mix is being chased with subtractive EQ on multiple
  tracks at once.
- When sidechain ducking is being applied to four or more elements — that
  is usually a sign that the arrangement is over-stacked.
- Anytime the writer thinks "I'll fix this in the mix." That sentence is
  a code smell for an arrangement problem.

## How to implement in Live 12

1. Identify the problem with one sentence ("the kick disappears in the
   drop").
2. Inspect the bars where the problem happens. Find every other element
   active at the same time.
3. For each element, ask: can I remove it for these specific bars, or
   reschedule it to play in the gaps between kicks?
4. Apply the arrangement edit first. Re-audition. Only after the
   arrangement is settled, apply EQ for the residual issues.
5. Save the pre-edit version with a comment. If the arrangement fix
   doesn't work, you have an undo point.

## Common pitfalls

- Defaulting to EQ because it feels like the "professional" move. EQ is a
  fine-grained tool, but arrangement is the coarse-grained one and most
  problems live at the coarse scale.
- Refusing to mute elements that you wrote. If an element doesn't earn
  its slot, remove it; sentimental attachment to writing decisions
  prevents finishing.

## Source

Mr. Bill describes his mix loudness approach as fundamentally an
arrangement habit: things are "all in the gaps" of the drums by design,
so the mix is loud because the writing is loud, not because the limiter
is doing heroic work.
