---
id: sending-stems
title: Sending stems
tags: [collaboration, stems, export, handoff]
synonyms: [export stems, send stems, consolidate, stem bounce, multitrack export, sending tracks]
intent: collaboration
related: [working-with-vocalists-remotely, session-handoff-conventions, sample-clearance]
spv: []
---

## What producers mean
Stems are the individual audio bounces of your song's track groups — drums, bass, vocals, synths — exported from the same start point with the same sample rate, ready for someone else to mix, master, remix, or perform. When a vocalist, mixing engineer, or remixer asks for "stems," they need consolidated WAV files they can drop into their own DAW and have everything line up.

## In practice

**Stem groups for a typical pop / EDM track:**
- **Kick** (or full drums if not separated)
- **Drums (no kick)** — snare, hats, percussion subgroup
- **Bass** — sub + mid bass combined or split
- **Lead synth**
- **Chords / pads**
- **Vocals (lead)**
- **Vocals (backing / adlibs)**
- **FX / risers / impacts**

For a mix engineer: 8-20 stems is normal. For a remixer: 5-10 broader groupings. Ask what the recipient wants.

**Two stem types:**

1. **Dry stems** — track audio with no FX bus processing applied (no master compression, no send reverbs printed in). Lets the recipient apply their own treatment.
2. **Wet stems / printed stems** — include the send FX and any track-level processing that's part of the sound design. Use when the FX *are* the sound (a vocal chop that depends on a granular reverb, a synth that's defined by its delay throws).

For mixing engineers: deliver **dry stems with a reference rough mix** so they can hear your intended balance. Print sends as separate stems when send FX are creative-essential.

**The "from bar 1" rule.** Every stem must start at the same timeline position — typically bar 1.1.1 of the project — even if the element doesn't enter until bar 32. Pad with silence. This makes drag-and-drop alignment trivial in the recipient's DAW. **Stems that start "where the audio starts" are useless** — the recipient has to time-align every file manually.

**Live export workflow:**

1. Set the **loop brace** to span the entire arrangement (typically bar 1.1.1 to bar 64.1.1 + a 2-bar tail for reverbs).
2. Confirm **all tracks unmuted**. Live's export uses what's audible.
3. **Freeze and Flatten** virtual instruments if you want stems-without-MIDI, or leave them frozen for portability.
4. **File → Export Audio/Video**:
   - **Rendered Track: All Individual Tracks** — exports each track separately
   - **Sample Rate: 48000 Hz** (or 44100 if delivering for streaming)
   - **Bit Depth: 24-bit**
   - **File Type: WAV**
   - **Normalize: OFF** — never normalize stems individually, it destroys the balance
   - **Convert to Mono: OFF**
5. Choose an empty folder. Live writes one WAV per track with the track name as filename.

**Sample rate alignment.** Confirm the recipient's project sample rate before exporting. Most mix engineers work at 48 kHz; sync work is 48 kHz; streaming is 44.1 kHz. Mixing across sample rates introduces unnecessary conversions. Default to **48 kHz / 24-bit WAV** unless told otherwise.

**Naming conventions** — rename Live's output to a clear scheme before sending:
```
01_Kick.wav
02_Drums_NoKick.wav
03_Bass.wav
04_Lead.wav
05_Chords.wav
06_VocalLead.wav
07_VocalBacking.wav
08_FX.wav
```
The numeric prefix preserves order. The descriptive name avoids "Audio 3.wav" ambiguity.

**Include a session info text file:**
```
Title: <song name>
Artist: <artist name>
Tempo: 120 BPM
Key: A minor
Sample rate: 48 kHz / 24-bit
Length: 3:42
Start: stems begin at bar 1, project tempo locked, no tempo changes
Notes: vocals are dry, no tuning applied. Wants modern pop master @-14 LUFS.
```

**Zip the folder** and send via WeTransfer, Dropbox, or Splice Bridge. Avoid email attachments — single file caps and bit-rot risk.

## Aura tools
Aura's `exportStems(format='wav-24-48', startFromBar=1, dry=true, mode='trackGroups')` runs the export correctly without manual configuration. It auto-names stems with numeric prefixes and generates the session-info text file. The agent should always include the reference rough mix as a bounced WAV alongside the stems.

## When to use
Export stems any time you're handing off to a mix engineer, remixer, mastering engineer who wants alternates, or a sync library that needs instrumental and a cappella versions. Also useful for live performance — DJs and live acts often play stems for on-the-fly remixing.

## When NOT to use
Don't deliver stems when the recipient wants a finished master — sending 20 WAV files when they asked for one MP3 wastes their time. Match the deliverable to the ask.
