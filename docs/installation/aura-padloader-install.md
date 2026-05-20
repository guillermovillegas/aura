# Aura Pad Loader — Installation & Verification

**Last updated:** 2026-05-20

## What this fixes

The original Aura Drum Rack pad-filling tool (`buildDrumSynthKit`)
silently no-ops on Live 12. Tracks ended up with empty pads and silent
playback. Root cause is documented in
`docs/research/drum-rack-pad-insertion-2026-05-20.md`.

The replacement, **`buildDrumSynthKitV2`**, ships entirely inside V8
JavaScript (`max-device/aura-extensions/live-api-helper.js`). **No
Max patcher edits are required.** The change is picked up the next time
`Aura.amxd` is loaded into a Live set, because V8 reads the JS files on
device init.

## Verifying the install (< 2 min)

You do **not** need to touch `Aura.amxd` in Max edit mode. Just confirm
the new code path is live in your running Aura device.

### Step 1 — Reload the Aura device in Live

If Live is already open:

1. Save your project (Cmd-S).
2. Right-click the Aura device header → **Reload Device** (or remove +
   re-drag it from the User Library). This forces Max V8 to re-load the
   JS files from disk.
3. Open the Max Console (Max menu → Window → Max Console). You should
   see:
   ```
   [aura] aura-dispatch.js loading...
   [aura] live-api-helper loaded via require
   ```

If you don't see those lines, the device didn't reload — try removing
and re-adding it.

### Step 2 — Send a smoke test from the Aura agent

In the Aura chat, send:

> Build me a fresh house track. Drums on track 1 using the V2 pad loader.

The agent will call `buildDrumSynthKitV2`. In the Max Console you should
see something like:

```
[aura] buildDrumSynthKitV2 ENTER track=1 deviceClass=DrumSampler
[aura] padloader: pad=36 ← DrumSampler (via live.object) — chain[0] devices 0 → 1
[aura] padloader: pad=38 ← DrumSampler (via live.object) — chain[1] devices 0 → 1
[aura] padloader: pad=39 ← DrumSampler (via live.object) — chain[2] devices 0 → 1
... (and so on for 10 pads)
[aura] buildDrumSynthKitV2 complete: 10/10 pads, 0 failure(s)
```

### Step 3 — Verify in Live's UI

Open the Drum Rack on the Drums track. Each of the 10 canonical pads
(kick=36, snare=38, clap=39, closedHat=42, openHat=46, crash=49, ride=51,
tom1=45, perc1=50, perc2=52) should now contain a **DrumSampler** device.
Playing MIDI note 36 should trigger the kick chain (silent until you
load a sample — that's a separate step the agent handles via
`loadSampleIntoDrumPad` or `buildDrumKit`).

### Step 4 — Inspect the probe file (optional)

Aura writes structured results to
`~/Music/Ableton/aura-pad-loader-result.json` after each call. Cat it:

```bash
cat ~/Music/Ableton/aura-pad-loader-result.json | jq .
```

Expected shape:

```json
{
  "trackIndex": 1,
  "deviceIndex": 0,
  "deviceClass": "DrumSampler",
  "placedCount": 10,
  "pads": [
    { "role": "kick", "midi": 36, "deviceClass": "DrumSampler", "via": "insert_chain+insert_device", "chainIndex": 0 },
    ...
  ],
  "failures": []
}
```

If `failures` is non-empty, every entry includes a `step` field
(`insert_chain`, `set_in_note`, or `insert_device`) and an `err` string
— forward that block to the agent and it will retry with
`deviceClass: "Simpler"` automatically.

## Older Live versions

`DrumSampler` is native to Live 12.1+. On Live 11 or earlier 12.x:

- Tell the agent: *"Use Simpler for the V2 pad loader."*
- The agent will pass `deviceClass: "Simpler"` to
  `buildDrumSynthKitV2`. Everything else is identical.

## Why there is no sidecar `.maxpat`

The research session (see
`docs/research/drum-rack-pad-insertion-2026-05-20.md`) confirmed that
the correct LOM protocol is fully reachable from V8 JavaScript —
Producer Pal does it the same way. The reason previous calls failed
was a wrong target (pad-level chain vs. rack-level chain) and a wrong
device class (M4L "DS Kick" vs. native "DrumSampler"). Both are fixed in
the V2 helper.

A user with no Max patching skill can install this in **under 2
minutes**: just reload the Aura device. There is nothing to wire by
hand.

## Rollback

If V2 misbehaves and you need to fall back to V1's manual-drag
workflow, the original `buildDrumSynthKit` is still exported and still
dispatched on the `buildDrumSynthKit` verb. The agent's CLAUDE.md /
chat.ts prompt prefers V2 but will fall back to telling the user to
drag a Drum Rack preset manually.
