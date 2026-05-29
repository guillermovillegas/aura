import { invoke } from '@tauri-apps/api/core';

export type OscArg =
  | { kind: 'Int'; value: number }
  | { kind: 'Float'; value: number }
  | { kind: 'Str'; value: string }
  | { kind: 'Bool'; value: boolean };

export type OscSendRequest = {
  host: string;
  port: number;
  address: string;
  args: OscArg[];
};

export async function oscSend(req: OscSendRequest): Promise<{ bytes_sent: number }> {
  return invoke('osc_send', { req });
}

// Convenience constructors.
export const arg = {
  i: (v: number): OscArg => ({ kind: 'Int', value: v | 0 }),
  f: (v: number): OscArg => ({ kind: 'Float', value: v }),
  s: (v: string): OscArg => ({ kind: 'Str', value: v }),
  b: (v: boolean): OscArg => ({ kind: 'Bool', value: v }),
};

const DEFAULT_HOST = '127.0.0.1';
const DEFAULT_PORT = 8765;

export async function send(address: string, ...args: OscArg[]): Promise<void> {
  await oscSend({ host: DEFAULT_HOST, port: DEFAULT_PORT, address, args });
}

// ---------------------------------------------------------------------------
// ACK protocol (companion side).
//
// Historically `send` resolved as soon as the UDP packet was written, so a
// mutation tool reported success even when Aura.amxd wasn't loaded or the
// op silently failed inside Live. `sendMutation` closes that gap: it sends
// the verb with a request-id envelope and waits for the Max device to write
// a matching ACK record, throwing on failure or timeout.
//
// Gated on device version: the companion only enables the ACK path once it
// has seen a v2 device (via verifyMaxLoaded → setAckCapable). Until then,
// `sendMutation` is byte-for-byte equivalent to `send`, so an older device
// — and every unit test that doesn't opt in — keeps working unchanged.
// ---------------------------------------------------------------------------

const ACK_SENTINEL = '__rid__';
const ACK_TIMEOUT_MS = 1200;
const ACK_POLL_MS = 40;

let ackCapable = false;

/** Enable/disable the ACK-waiting path. Called by chat.ts after the health
 *  probe reports the device version. */
export function setAckCapable(value: boolean): void {
  ackCapable = value;
}

function mintRequestId(): string {
  return `aura-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export type AckOutcome =
  | { status: 'ok'; result: unknown }
  | { status: 'error'; code: string; message: string }
  | { status: 'timeout' };

async function waitForAck(requestId: string, timeoutMs: number): Promise<AckOutcome> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const rec = await invoke<{ data: Record<string, unknown> }>('read_ack', {
        requestId,
      });
      const d = rec.data ?? {};
      if (d.status === 'error') {
        const err = (d.error ?? {}) as Record<string, unknown>;
        return {
          status: 'error',
          code: String(err.code ?? 'unknown'),
          message: String(err.message ?? ''),
        };
      }
      return { status: 'ok', result: d.result ?? null };
    } catch {
      // Record not written yet — keep polling until the deadline.
      await new Promise((resolve) => setTimeout(resolve, ACK_POLL_MS));
    }
  }
  return { status: 'timeout' };
}

/**
 * Send a state-changing verb and (when ACK-capable) wait for the device to
 * confirm it executed. `verb` is the bare selector — the `/aura/` prefix is
 * added here. Throws on a confirmed in-Live failure or on timeout so callers
 * (chat.ts dispatch loop, recipe executors) surface a real error instead of
 * recording a bogus "ok".
 */
export async function sendMutation(verb: string, ...args: OscArg[]): Promise<void> {
  const address = `/aura/${verb}`;
  if (!ackCapable) {
    await send(address, ...args);
    return;
  }
  const requestId = mintRequestId();
  await send(address, arg.s(ACK_SENTINEL), arg.s(requestId), ...args);
  const outcome = await waitForAck(requestId, ACK_TIMEOUT_MS);
  if (outcome.status === 'timeout') {
    throw new Error(
      `Aura device did not acknowledge "${verb}" within ${ACK_TIMEOUT_MS}ms — the device may not be loaded on a track.`,
    );
  }
  if (outcome.status === 'error') {
    throw new Error(`"${verb}" failed in Live (${outcome.code}): ${outcome.message}`);
  }
}
