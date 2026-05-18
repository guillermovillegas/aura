---
id: vocal-delay-throws
title: Vocal Delay Throws
tags: [vocal, delay, automation, throws]
synonyms: [throw delay, vocal throw, one-shot delay, slap throw, dotted throw, eighth throw, end-of-line throw, delay tail, automated throw]
intent: vocal-processing
related: [delay-techniques, vocal-reverb-sends, ad-libs]
spv: [thrown@vocal, delayed@vocal]
---

## What producers mean
A "throw" is a delay effect applied to a single word or phrase — usually the last word of a line — that creates an echoing tail trailing off into space. Unlike an always-on delay send, throws are *automated*: the send level is normally at −∞ and ramps up only for the chosen word, then back down. Producers say "throw delay on the last word", "give it an eighth throw", "dotted throw on 'forever'". The throw creates space, signals a line-ending, and adds professional polish without making the rest of the vocal sound delayed. Slap throws (very short, no feedback) are common in pop; dotted-8th throws are common in rap and EDM.

## How to achieve it in Live 12 stock devices
Setup the return:
1. Create a return track. `loadDevice` **Echo** (or **Delay** if simpler).
2. Echo settings: **Sync on**, **Time L = 1/4**, **Time R = 1/4 dotted** (or both at 1/4 dotted for a single rhythmic feel), **Feedback 30–45%** (enough for 2–4 audible repeats), **Mix 100% wet** on the return.
3. Color: **Filter** band-pass 200 Hz – 5 kHz on the Echo, **Drive +2 dB**, slight **Wobble** and **Flutter** for analog feel.
4. Width 100% — throws should occupy the full stereo field.

Eighth-note slap throw (pop, R&B):
1. **Echo** Sync on, Time **1/8**, Feedback **20%** (short tail), Mix 100% wet.
2. Slight filter HP at 300 Hz.

Dotted-8th throw (rap, EDM):
1. **Echo** Sync on, Time **3/16** (dotted-8th), Feedback **35–50%**, Mix 100% wet.
2. Filter band-pass to thin the throw so it doesn't compete with the dry vocal.

1/4 dotted throw (bigger, anthemic):
1. **Echo** Sync on, Time **3/8** (dotted-quarter), Feedback **40%**, slight modulation.

Automating the throw:
1. Send vocal to the return. Send level normally at **−∞ dB**.
2. Open send automation lane: `setMixer` automation on the send.
3. For each throw word: draw automation from −∞ → **−6 dB** (or −3 dB for a bigger throw) ONE step before the word lands, hold through the word, then ramp back to −∞ over the next 1/4 to 1/2 bar.
4. The shape matters: snap UP fast (don't fade in — you want the throw to start with the word), and ramp DOWN slow so the tail decays naturally.

Variations:
- **End-of-line throws** — automate every line ending; standard rap polish.
- **Specific-word emphasis** — throw a key lyric word for impact.
- **Question-mark throws** — throw the final syllable of a rising-inflection line; reinforces the lift.
- **Hook word throws** — throw the title word every time it appears.

Pro touches:
- Place an **EQ Eight** on the return with a HP at 250 Hz so throws don't add low-mid wash.
- Sidechain duck the throw return: **Compressor** on the return AFTER the Echo, sidechain from the dry vocal, ratio 4:1, threshold for 6 dB GR. The throw audibly recedes when the vocal is singing the next line, then blooms back as the vocal stops.
- Pan throws slightly opposite the dry vocal if dry is off-center.

Aura: `applySpv` "throw delay" creates the dotted-8th Echo return at proper settings. The agent can identify likely throw moments (line endings, hook words) and pre-stage automation; the user confirms which words get the throw.

## When to use
End of phrases in rap, pop, R&B, EDM vocal hooks. Hook words you want to emphasize. Question or exclamation moments. Title-word repetitions. Any time a line ends and the next has a beat or more of breathing room — the throw fills that breath musically.

## When NOT to use
Continuous singing where the next line starts immediately — the throw tail collides with the next dry word and creates mud. Spoken word or rapid rap verses where every syllable is wall-to-wall. Avoid throwing on every line — overuse turns the technique into a tic. Don't throw on words that contain sibilants without de-essing first — the throw amplifies "s" tails into hiss.
