# Drum Rack pad device insertion — root cause + workaround

Date: 2026-05-20
Author: agent research session
Time budget: 2.5h

## TL;DR

The "M4L V8 LOM cannot insert devices into Drum Rack pad chains" claim
in `src/agent/chat.ts` was half-right. The LOM **can** insert devices
into pad chains from V8 JavaScript. The reason every prior call returned
`ok` with `devices 0 → 0` was **two conflated bugs**, not a missing
LiveAPI feature:

1. **Wrong target.** We called `insert_device` on
   `live_set tracks T devices D drum_pads M chains 0`. For an empty pad,
   that chain object **does not exist** until a chain is materialized at
   the **Drum Rack device level**. The pad's `chains` child is read-only.
2. **Wrong device class.** We tried to insert `"DS Kick"`, `"DS Snare"`,
   `"DS HH"`, etc. These are **Max for Live devices**, and Live's LOM
   `insert_device` documentation explicitly states:
   > "only native Live devices are supported (not Max for Live devices
   > or plug-ins)."
   So `insert_device("DS Kick", -1)` returned ok (the call was accepted)
   but Live silently refused (the device class is non-native).

These combine into a perfect silent-noop: the wrong call against the
wrong target. Hence "six method paths returned ok, devices 0 → 0".

## Correct protocol (verified via Producer Pal source)

Producer Pal at `adamjmurray/producer-pal` is the highest-value reference
in this space. Their `src/tools/shared/device/helpers/device-chain-creation-helpers.ts`
encodes exactly this pattern for drum-pad chain creation:

```ts
// device = the Drum Rack LiveAPI handle
//        (live_set tracks T devices D)
// targetInNote = pad MIDI note (36, 38, 39, ...)

for (let i = 0; i < chainsToCreate; i++) {
  device.call("insert_chain");                       // 1) create chain at rack level
  const chains = device.getChildren("chains");
  const newChain = chains.at(-1);                    // 2) it lands at the end
  newChain.set("in_note", targetInNote);             // 3) bind to a specific pad
}
```

Then device insertion happens on the **new chain**, per
`src/tools/device/create/create-device.ts`:

```ts
container.call("insert_device", deviceName, position);
// container is the freshly-created chain (LiveAPI)
// deviceName MUST be one of the native devices in VALID_DEVICES
// returns ["id", chainId-or-deviceId] on success
```

`VALID_DEVICES.instruments` in Producer Pal explicitly lists
`"DrumSampler"` (Live 12.1+) and excludes every `DS *` Drum Synth — for
the same reason we hit a wall.

## Native device candidates per pad role

| Role        | Native class for `insert_device` | Notes |
|-------------|----------------------------------|-------|
| Any pad     | `"DrumSampler"` (Live 12.1+)     | Single-sample drum-shaped sampler; pairs naturally with the pad/chain in_note model |
| Any pad     | `"Simpler"`                       | Older but universally available |
| Any pad     | `"Sampler"`                       | Full sampler |
| Whole kit   | `"Impulse"`                       | Single device with 8 internal slots, owns its own MIDI mapping; sits on the **track**, not on pad chains. Different model. |

Drum Synth devices (DS Kick / DS Snare / DS HH / DS Clap / DS Cymbal /
DS Tom / DS Clang / DS FM) are **Max for Live** under
`Max For Live → Max Instruments`. They cannot be reached by
`insert_device` — confirmed by Cycling74 docs:
<https://docs.cycling74.com/apiref/lom/chain/> ("only native Live devices
are supported").

## Sources consulted

- <https://docs.cycling74.com/apiref/lom/rackdevice/> — `insert_chain` signature
- <https://docs.cycling74.com/apiref/lom/drumpad/> — confirms DrumPad.chains is **read-only**, no `insert_chain` on DrumPad itself
- <https://docs.cycling74.com/apiref/lom/chain/> — `insert_device(device_name, [index])`, native-only restriction
- <https://github.com/adamjmurray/producer-pal/blob/main/src/tools/shared/device/helpers/device-chain-creation-helpers.ts> — `autoCreateDrumPadChains` reference implementation
- <https://github.com/adamjmurray/producer-pal/blob/main/src/tools/device/create/create-device.ts> — `insert_device` invocation pattern
- <https://github.com/adamjmurray/producer-pal/blob/main/src/tools/constants.ts> — `VALID_DEVICES` whitelist (note: only native classes, DS* excluded)
- <https://github.com/adamjmurray/producer-pal/issues/510> — confirms Producer Pal hits the same wall for M4L / non-native devices ("API limitation preventing programmatic device addition")
- <https://www.ableton.com/en/blog/live-121-adds-auto-shift-drum-sampler-and-more-now-in-public-beta/> — DrumSampler is native in 12.1+

## Decision

Approach **A (sidecar `.maxpat`)** is **unnecessary**. The fix lives entirely
in V8 JavaScript:

1. Use `device.call("insert_chain")` at the **Drum Rack** level (not pad,
   not pre-existing chain).
2. Set `in_note` on the new chain to the pad MIDI.
3. Call `insert_device` on the new chain with a **native** class
   (`"DrumSampler"` for Live 12.1+, fall back to `"Simpler"`).

This means we ship `buildDrumSynthKitV2` (V8) and document the V1 trap.
No bpatcher/sidecar required, no manual patcher surgery for the user.

Dead ends (logged so future-me doesn't repeat):

- `pad.call("create_chain")` / `pad.call("add_chain")` — these are not
  documented methods on DrumPad. Throw silently or noop.
- `chain.call("insert_device", "DS Kick", -1)` — accepted but ignored
  because "DS Kick" is M4L.
- `track.call("insert_device", "DS Kick", -1)` with selected pad —
  same root cause (M4L class). Also routes to the *track*, not the chain.
- Live.app browser walk to find "DS Kick" → `browser.call("load_item", id)`
  — works while a pad is **hot-swapped/selected** in the UI, but the
  hot-swap-target API is not reachable from V8 (the Browser API is
  documented as M4L-patcher only). Producer Pal does not attempt this.

## What stays unsolved

If a user *specifically* wants Drum Synth (DS *) devices in pads via the
agent, that path remains closed from V8. The workaround is to insert
`DrumSampler` (which sounds great and is native) or, for DS-specifically,
the user drags the DS instrument onto the pad manually. The agent should
prompt this clearly.
