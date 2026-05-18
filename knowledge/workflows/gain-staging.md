---
id: gain-staging
title: Gain staging
tags: [workflow, mixing, levels, headroom, fundamentals]
synonyms: [levels, headroom, level-discipline, signal-flow, dBFS, calibration, level-management]
intent: workflow-recipe
related: [mix-a-vocal, mix-a-kick, finish-a-song]
spv: []
---

## When to use this
The mix is clipping, plugins sound harsher than expected, the master is fighting the limiter, or imported stems are at radically different levels. Producer says "everything is too loud" or "why does my mix sound squashed?". Gain staging is the foundation that every other mixing decision rests on.

## Sequential recipe

1. **Establish the headroom target** — every track should peak no higher than -6 dBFS, average around -18 dBFS RMS. The master bus should peak at -6 dBFS pre-limiter with the full arrangement playing. This leaves room for sum-bus processing and prevents inter-sample peaks.
2. **Audit incoming levels per track** — call listTracks. For each, play the loudest section in solo and check the meter. Anything peaking above -6 dBFS gets pulled down — but use clip gain or the track's input trim, not the mixer fader. setMixer faders should stay near 0 dB until later mix balancing.
3. **Set kick and snare first as level anchors** — solo the kick. Adjust its clip gain so it peaks around -8 dBFS. Solo the snare and match it to peak around -10 dBFS. These two tracks become the reference for everything else.
4. **Balance the rest of the kit to the anchors** — unmute hi-hats, percussion, cymbals. Pull each to feel right against the kick/snare without touching the kick or snare faders. The drum group bus should peak around -6 dBFS with the full kit playing.
5. **Add bass and check the low-end sum** — solo kick + bass together. Their combined peak should not exceed -4 dBFS. If it does, you have a low-end conflict, not a level problem — sidechain them: setSidechainSource(bassIndex, kickIndex).
6. **Layer in chords, pads, leads at conversational level** — each new element should sit so that the previous balance still reads correctly. New track louder than the existing mix = pull it down before continuing. Default new tracks to -12 dB and bring up.
7. **Vocals last, set to taste** — vocals are the most variable. Aim for the lead vocal to peak around -6 dBFS post-chain (after compression and EQ), sitting just on top of the instrumental in playback.
8. **Check the master bus meter** — with everything playing, the master should peak between -6 and -3 dBFS before any limiter or maximizer. If it's already peaking at 0 dBFS, you are not gain staged; pull the group buses down equally (drums -3 dB, music -3 dB, vocals -3 dB) rather than touching individual tracks.
9. **Insert a metering plugin on the master to verify** — loadDevice(masterIndex, 'Spectrum') and loadDevice(masterIndex, 'LoudnessMeter'). Confirm integrated LUFS while playing the full track sits around -16 to -18 LUFS pre-master-bus processing. This leaves headroom for the final master chain to bring you to -10 to -8 LUFS without crushing.
10. **Group bus discipline** — every group bus (drum bus, music bus, vocal bus) should peak around -6 dBFS individually. If a group bus is hitting 0 dBFS but the master is fine, the group has internal imbalance — open it and rebalance the tracks inside, don't pull the bus fader.
11. **Save a "balanced rough" snapshot** — before any character processing (saturation, drive, parallel comp) bounce a reference mix of just the gain-staged balance. If later moves go wrong, you can always return to this neutral baseline.

## Decisions producers face
- **Headroom target** — -6 dBFS is the safe modern standard. Older "mix into the red" workflows assumed analog summing and do not apply to digital mixes.
- **Group buses or flat routing** — group buses make gain staging easier (one fader controls a section) but add latency on some DAWs. Worth it for any project over 16 tracks.
- **Pre-fader or post-fader sends** — reverb and delay sends should be post-fader so they scale with the dry track's level. Sidechain triggers should be pre-fader so muting the trigger doesn't break the duck.
- **Normalize incoming stems or trust the producer** — when receiving stems from collaborators, never normalize; preserve their gain decisions. Use clip gain to bring them into your -18 dBFS RMS range.
- **K-system or dBFS** — modern DAWs use dBFS. K-system metering is a niche broadcast standard, not relevant for music production.

## When NOT to use this
Skip a full gain-staging pass during initial sketching when momentum matters more than levels. Bad gain staging during a sketch is fine because the sketch will get rebuilt. Apply this recipe once the arrangement is committed and you are entering mix mode. Also skip when receiving a project from a mix engineer who has already gain staged — re-doing their work just adds noise.
