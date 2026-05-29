# Proposal: Request-ID + Structured ACK for OSC Mutations

Status: draft — not yet implemented.
Scope: contract change between the TS companion (`src/ableton/`) and the
Max device (`max-device/aura-extensions/`).

## Problem

Today, every state-changing tool dispatch in `applyToolCall` resolves as
soon as the OSC packet is sent:

```ts
return send('/aura/setDeviceParam', arg.i(0), arg.s('EQ Eight'), …);
```

`send` returns `Promise<void>` once the UDP packet is written. The agent
loop then records the tool call as `result: 'ok'`. The system prompt in
`src/agent/chat.ts` acknowledges this is a lie — `'ok'` does **not**
mean Live executed the operation, it only means the packet was emitted.

Failure modes that currently look like success:
- `Aura.amxd` not loaded on any track (probe-file healthcheck covers
  the gross case, but per-call failures still slip through).
- Device name not found on the target track (`live-api-helper.js`
  `setDeviceParam` logs to the Max console and returns).
- Parameter name typo (`'Frequency '` vs `'Frequency'`).
- LiveAPI raised an exception inside `safe()` — the wrapper swallows it.

The current `verifyMaxLoaded` + tail-of-`aura-max.log` heuristic catches
some of these post-hoc, but it's a guess by string-match, not a contract.

## Proposal

Every mutation OSC carries a **request id** as its first argument, and
the Max device writes a per-request **ACK record** to a single rolling
file. The TS dispatcher waits for the matching record (with a short
timeout) before resolving.

### Wire format

OSC outbound (TS → Max), new first argument on every `/aura/<mutation>`:

```
/aura/setDeviceParam <reqId:string> <trackIndex:int> <deviceName:string>
                     <paramName:string> <value:float>
```

`reqId` shape: `aura-<base36 timestamp>-<random6>` (matches the existing
healthcheck request id format in `bridge.ts`).

Read-only tools (`/aura/ping`, `/aura/listTracks`, `/aura/healthcheck`,
…) keep their existing shape. Their existing probe-file roundtrip
already encodes a request id where it matters.

### ACK record

The Max helper appends one JSON object per request to
`~/Music/Ableton/aura-acks.ndjson`. Newline-delimited so the TS reader
can tail-and-parse without locking. Each record:

```json
{
  "requestId": "aura-lpqg9e-h7x2k1",
  "verb": "setDeviceParam",
  "ts": 1735420800123,
  "status": "ok" | "error",
  "result": <verb-specific payload, optional>,
  "error": { "code": "param_not_found", "message": "…" }   // when status=error
}
```

`result` is verb-specific and small (no full probe payloads — those
still go to their dedicated files):
- `setDeviceParam` → `{ resolvedDeviceIndex: 2, oldValue: 0.5, newValue: 0.62 }`
- `loadDevice` → `{ newDeviceIndex: 4 }`
- `createMidiTrack` → `{ newTrackIndex: 7 }`
- `setMixer` → `{ applied: ["volume", "panning"] }`

`error.code` is a small enum the TS layer can switch on:
`device_not_found`, `param_not_found`, `no_live_api`, `invalid_args`,
`lom_exception`.

### TS side

A new `sendWithAck(verb, args, timeoutMs)` helper in
`src/ableton/osc.ts`:

```ts
export async function sendWithAck(
  verb: string,                                // 'setDeviceParam'
  args: OscArg[],
  timeoutMs = 800,
): Promise<AckResult> {
  const requestId = mintRequestId();           // same shape as health
  await send(`/aura/${verb}`, arg.s(requestId), ...args);
  return await waitForAck(requestId, timeoutMs);
}
```

`waitForAck` calls a new Rust command `read_ack(requestId, timeoutMs)`
that tails `aura-acks.ndjson` until it finds the matching record or the
deadline expires. Returns one of:

- `{ status: 'ok', result }`
- `{ status: 'error', code, message }`
- `{ status: 'timeout' }`  — device probably not loaded, or crashed

`applyToolCall` switches every mutation branch from `send(...)` to
`sendWithAck(...)`, returns the structured result, and `chat.ts`
records it in the tool-call trace instead of the bogus `'ok'`.

### Max side

`aura-dispatch.js` wraps every `helper.*` call:

```js
case 'setDeviceParam': {
  var reqId = args[0];
  var rest  = args.slice(1);
  ack(reqId, 'setDeviceParam', function () {
    return helper.setDeviceParam(rest[0], rest[1], rest[2], rest[3]);
  });
  return;
}
```

`ack(reqId, verb, fn)` runs `fn`, catches LiveAPI exceptions, and
appends one NDJSON line via `Max.outlet` → `[text @write append]` or
direct `Max.openFile` write — same pattern the existing probe writers
use.

Each `helper.*` mutation returns a small result object (or throws with
a tagged error code) instead of plain `void`. `safe()` becomes a
classifier rather than a swallower.

### Backpressure & file size

- The TS layer rotates `aura-acks.ndjson` to `.1` at 1 MB. Same pattern
  as `aura-max.log`.
- Old ACKs the TS side has already consumed are not needed long-term;
  `waitForAck` reads from the **end** of the file (last 64 KB is plenty
  for in-flight requests).

### Failure modes after this lands

| Symptom                              | New behavior                                |
| ------------------------------------ | ------------------------------------------- |
| Aura.amxd not loaded                 | `sendWithAck` times out → tool result error |
| Wrong device name                    | ACK `status: error`, `code: device_not_found` |
| Wrong param name                     | ACK `status: error`, `code: param_not_found`  |
| LiveAPI exception                    | ACK `status: error`, `code: lom_exception`    |
| Old Aura device version (pre-ACK)    | `sendWithAck` times out — surface to user, prompt reinstall |

## Migration plan

1. Land the wire format on **both sides** behind a feature flag
   (`AURA_OSC_ACK_V2`).
2. Bump the device version string in `helper.healthcheck()`; TS reads
   it from `aura-health.json` and only switches to `sendWithAck` when
   the device reports `>= 2.0`.
3. After one release of dual-path code, remove the flag.

## What this does **not** fix

- Race conditions between rapid sequential calls (e.g. recipe step 3
  reading state changed by step 2). The ACK confirms step 2 finished;
  step 3 then has fresh authoritative state from its own probe read.
- Tools that *intentionally* return long-running results (e.g.
  `listDrumPads`) — those keep their dedicated probe files.

## Open questions

- Should `result` ever include enough state to skip a follow-up probe
  read? Probably not for v1 — small ACKs only, big state via probes.
- Do we need a `cancel(requestId)` to abort an in-flight LOM operation?
  None of the current verbs are long enough to need it.
