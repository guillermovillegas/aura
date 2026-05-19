---
id: orchestral-mixing
title: Orchestral mixing
tags: [orchestral, mixing, mic-position, reverb, panning, depth]
synonyms: [orchestral mix, mic positions, decca tree, hall, close mic, panning orchestra, depth, balance]
intent: shape-orchestral-production
related: [sound-as-space, orchestral-in-live-12, sample-libraries-orchestra]
spv: []
---

## What it is
Orchestral mixing is the art of placing sampled or recorded ensembles in a believable acoustic space, balanced by section, with the right front-to-back depth and left-to-right spread.

## Mic positions
Most orchestral libraries provide multiple recorded microphone positions:
- **Close (spot mics)** — placed within a few feet of the player; dry, detailed, attack-rich. Use for proximity and presence.
- **Decca Tree** — three-mic array above the conductor; the canonical orchestral perspective. Balanced room and section detail.
- **Hall / ambient** — far mics capturing room sound. Adds depth and bloom.
- **Stereo / mid-side** — a stereo pair; common for smaller libraries with one position.
- **Surround (Ls/Rs)** — rear-channel ambience. For 5.1 / 7.1 / Atmos mixes.

A good mockup uses CLOSE and DECCA in balanced proportion, with a touch of HALL for depth. Pure close = unnatural exposure. Pure hall = mushy. Default starting balance: close -6 dB, decca 0 dB, hall -8 dB.

## Front-to-back depth (the orchestra's "z-axis")
Real orchestras have depth — strings are close to the audience, woodwinds further back, brass further still, percussion at the back. To recreate this from samples:
- **Less reverb send = closer; more reverb send = further back**. Set send levels per section: strings 15-20% wet, woodwinds 25%, brass 30%, percussion 30-35%.
- **Pre-delay shifts perceived distance**. Short pre-delay (10-20 ms) = closer; long pre-delay (60-120 ms) = further into the room.
- **EQ darkening for distance**. Distant instruments lose high frequencies in real rooms. A subtle low-pass shelf at -2 dB at 10 kHz on brass and percussion pushes them back.

## Panning by seat position
- **Violin I** — pan left around -25 to -35
- **Violin II** — pan -10 to +10 (center-left to center-right, depending on traditional vs American seating)
- **Viola** — pan +5 to +20
- **Cello** — pan +20 to +35
- **Double bass** — pan +30 (slightly right of cellos)
- **Woodwinds** — center, slight L-R spread per instrument (flute -10, oboe 0, clarinet +5, bassoon +10)
- **Horns** — slight left -15
- **Trumpets** — slight right +15
- **Trombones / tuba** — slight right +20
- **Percussion** — varies; timpani slight right, snare slight left, cymbals/gong slight right or center

If your library already has positional recording (Spitfire, Berlin), DO NOT re-pan — it's baked in. Re-panning recorded-in-position libraries narrows and confuses the image.

## Reverb choices
- **Convolution reverb** — captures real-hall impulse responses; the most realistic. Live's Hybrid Reverb convolution mode with hall IRs (Vienna Konzerthaus, Air Studios) is the natural choice.
- **Algorithmic** — Hybrid Reverb algorithmic side; less natural but more controllable; useful for cinematic non-acoustic tails.
- **One shared reverb** — best practice is ONE reverb bus that all orchestral tracks send to. Multiple reverbs make sections sit in different rooms.

## Mastering for film vs streaming
- **Film theatrical** — wide dynamic range; loudness around -23 LUFS integrated; preserve quiet moments and impact peaks
- **Streaming / soundtrack release** — louder; -14 LUFS integrated, more compression on master, less dynamic range
- **TV broadcast** — varies by region; CALM Act / EBU R128 around -23 to -27 LUFS dialogue-anchored
- Never compress the orchestra master heavily — orchestral dynamics ARE the music; aim for 2-3 dB max gain reduction on the master glue compressor

## How to evoke in Live 12 stock devices
- All orchestral tracks send to one Reverb return with Hybrid Reverb (convolution hall IR, 2.4 s decay, pre-delay 30 ms, wet 100% on return)
- Per-section send amounts: strings -16 dB, woodwinds -12 dB, brass -10 dB, percussion -10 dB
- EQ Eight on the brass and perc returns with low-pass shelf -2 dB at 10 kHz for distance
- Master bus: Glue Compressor 2:1, attack 30 ms, release auto, threshold for 1.5-2 dB GR; light EQ Eight tilt -0.5 dB at 12 kHz for air

## When to invoke
User asks for "orchestral mix", "mic positions", "decca tree", "orchestra reverb", "panning", "front to back", "depth in mix".
