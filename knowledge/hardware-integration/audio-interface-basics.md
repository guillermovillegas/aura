---
id: audio-interface-basics
title: Audio interface basics
tags: [hardware-integration, audio-interface, latency, sample-rate, buffer]
synonyms: [audio interface, sample rate, buffer size, latency, monitoring, asio, core audio, direct monitoring]
intent: hardware-integration
related: [external-instrument-routing, midi-clock-and-sync, monitor-calibration-basics]
spv: []
---

## What producers mean
The audio interface is the box (or chip) that gets analog signal in and out of your computer: mic preamps for tracking, line inputs for synths, line outputs to monitors and headphones, MIDI ports for hardware control. Its configuration — sample rate, buffer size, latency compensation, monitoring path — determines how Live sounds and feels. When a producer says "there's a delay between my keyboard and what I hear" or "Live is crackling," it's almost always an interface configuration issue.

## In practice

**Sample rate.** The number of samples per second the interface captures and plays. Standard options:

- **44.1 kHz** — CD and streaming standard. Use for projects targeting Spotify, Apple Music, vinyl, and most distribution. Lowest CPU load.
- **48 kHz** — video, broadcast, sync standard. Use for projects targeting film, TV, YouTube, video sync work. Most modern producers default here even for music-only projects because it's the industry interchange standard.
- **88.2 / 96 kHz** — higher resolution. Theoretical benefits for processing artifacts and pitch shifting; doubles CPU and disk load. Use for serious mastering or when working with high-resolution sources. Most producers don't need it.
- **192 kHz** — rare for music; useful for specific scientific or high-end orchestral work. Quadruples CPU vs 48 kHz. Almost never necessary.

**Set the sample rate in two places** that must match: the interface's control panel and Live's Preferences → Audio → Sample Rate. Mismatch causes the wrong tempo, pitch shift, or buzzing.

**Buffer size.** The number of samples Live processes in each callback chunk. Smaller buffer = lower latency but higher CPU strain; larger buffer = higher latency but more CPU stability.

- **64 samples @ 44.1 kHz ≈ 1.5 ms** — extremely low latency, for live tracking. CPU strain may cause clicks on busy projects.
- **128 samples @ 44.1 kHz ≈ 3 ms** — common tracking sweet spot.
- **256 samples @ 44.1 kHz ≈ 6 ms** — good for general production.
- **512 samples @ 44.1 kHz ≈ 12 ms** — comfortable for mixing-heavy sessions.
- **1024 samples @ 44.1 kHz ≈ 23 ms** — for big mix sessions with lots of plugins; too laggy to track through.

**Tracking rule of thumb:** total round-trip latency should be under 10 ms for the player to feel "in time." Live's Preferences → Audio shows the total round-trip latency including the interface's I/O buffers.

**ASIO (Windows) and Core Audio (macOS).** Drivers that bypass the OS audio stack for lower latency. On Windows, always use the manufacturer's ASIO driver; if not available, FlexASIO or ASIO4ALL as fallback. On macOS, Core Audio is built in and works reliably.

**Direct monitoring vs DAW monitoring.**

- **Direct monitoring** (zero-latency monitoring) — the interface routes input audio to output internally, bypassing the computer. No Live plugins, no latency, but no effects either. Use for tracking vocals or guitars where any latency feels wrong.
- **DAW monitoring** (Live-routed monitoring) — input audio flows into Live, gets processed by track plugins, then out. You hear effects (reverb on the vocal during tracking) but with round-trip latency.

Most interfaces have a direct monitor mix knob — set this to "Playback" (Live's output) when overdubbing so you hear your existing tracks, and to a blend of Playback + Input when tracking.

**Loopback** — some interfaces (RME, MOTU, modern Focusrite) offer a virtual loopback input that re-routes Live's master output back into Live as an input. Useful for:
- Capturing system audio (a Zoom call's audio, a YouTube reference)
- Bouncing real-time processed audio through external hardware effects in a feedback loop

**Headroom and gain staging at the interface.** Don't run inputs hot. Peak around -12 to -6 dBFS during tracking — gives the converter headroom and leaves room for mix processing. Modern 24-bit converters have so much dynamic range that mid-level signals are noiseless; "tracking hot" is a hangover from 16-bit days.

**Multi-channel routing for hardware.** Interfaces with 8+ I/O let you connect multiple hardware synths simultaneously. In Live, each pair of inputs becomes a selectable source for audio tracks and External Instrument devices (see `external-instrument-routing`).

**Common interface-related problems:**

- **Clicks and pops during playback** — buffer too small. Increase buffer.
- **Audio drops out** — interface USB connection unstable or sharing bus with another high-bandwidth device. Try a different USB port, ideally directly to the computer (not through a hub).
- **Pitch shift on bounce** — sample rate mismatch between Live and the interface.
- **Latency feels wrong even with low buffer** — Live's "Driver Error Compensation" (Preferences → Record Warp Launch → Driver Error Compensation) may need a manual offset. Ping plug-in or interface manual will give the typical value.
- **Stereo image swapped** — interface output cables routed L→R and R→L at the speakers. Check the physical wiring.

## Aura tools
Aura reads `getInterfaceConfig()` to report sample rate, buffer size, and reported round-trip latency. Will warn if sample rate is mismatched with the project, or if buffer is too low for the current plugin count. Cannot directly change interface buffer (that's an OS/driver concern) but can suggest values.

## When to use
Set sample rate at project start based on delivery target (44.1 kHz for streaming-only, 48 kHz for everything else). Set buffer size based on session phase: small (64-128) for tracking, larger (256-512) for mixing. Re-check direct monitoring routing whenever a vocal track session is starting.

## When NOT to use
Don't change sample rate mid-project — Live's warping handles tempo conversion fine, but sample rate conversion of every audio file in the project introduces unnecessary processing and possible quality loss. Decide once at the start and commit.
