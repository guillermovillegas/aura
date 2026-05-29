import { describe, it, expect, vi, beforeEach } from 'vitest';

const { invokeMock } = vi.hoisted(() => ({ invokeMock: vi.fn() }));
vi.mock('@tauri-apps/api/core', () => ({
  invoke: invokeMock,
}));

import { arg, sendMutation, setAckCapable } from '@/ableton/osc';

describe('osc bridge', () => {
  it('builds typed args correctly', () => {
    expect(arg.i(42)).toEqual({ kind: 'Int', value: 42 });
    expect(arg.f(0.5)).toEqual({ kind: 'Float', value: 0.5 });
    expect(arg.s('hi')).toEqual({ kind: 'Str', value: 'hi' });
    expect(arg.b(true)).toEqual({ kind: 'Bool', value: true });
  });

  it('coerces non-integer Int values to integers', () => {
    expect(arg.i(3.9)).toEqual({ kind: 'Int', value: 3 });
  });
});

describe('sendMutation ACK protocol', () => {
  beforeEach(() => {
    invokeMock.mockReset();
    setAckCapable(false);
  });

  it('sends plain OSC (no envelope) when not ack-capable', async () => {
    invokeMock.mockResolvedValue({ bytes_sent: 4 });
    await sendMutation('setTempo', arg.f(120));
    expect(invokeMock).toHaveBeenCalledTimes(1);
    const [cmd, payload] = invokeMock.mock.calls[0];
    expect(cmd).toBe('osc_send');
    expect((payload as { req: { address: string; args: unknown[] } }).req.address).toBe(
      '/aura/setTempo',
    );
    // No __rid__ sentinel prepended.
    expect((payload as { req: { args: Array<{ value: unknown }> } }).req.args[0].value).toBe(120);
  });

  it('prepends the __rid__ envelope and resolves on an ok ACK', async () => {
    setAckCapable(true);
    invokeMock.mockImplementation((cmd: string, payload: unknown) => {
      if (cmd === 'osc_send') return Promise.resolve({ bytes_sent: 8 });
      if (cmd === 'read_ack') {
        const requestId = (payload as { requestId: string }).requestId;
        return Promise.resolve({ data: { requestId, status: 'ok' } });
      }
      return Promise.reject(new Error('unexpected'));
    });
    await expect(sendMutation('setTempo', arg.f(120))).resolves.toBeUndefined();
    const sendCall = invokeMock.mock.calls.find((c) => c[0] === 'osc_send')!;
    const args = (sendCall[1] as { req: { args: Array<{ value: unknown }> } }).req.args;
    expect(args[0].value).toBe('__rid__');
    // args: ['__rid__', <reqId>, 120]
    expect(args[2].value).toBe(120);
  });

  it('throws with the code/message when the device reports an error ACK', async () => {
    setAckCapable(true);
    invokeMock.mockImplementation((cmd: string, payload: unknown) => {
      if (cmd === 'osc_send') return Promise.resolve({ bytes_sent: 8 });
      if (cmd === 'read_ack') {
        const requestId = (payload as { requestId: string }).requestId;
        return Promise.resolve({
          data: { requestId, status: 'error', error: { code: 'param_not_found', message: 'nope' } },
        });
      }
      return Promise.reject(new Error('unexpected'));
    });
    await expect(sendMutation('setDeviceParam', arg.s('EQ Eight'))).rejects.toThrow(
      /param_not_found/,
    );
  });

  it('throws a timeout error when no ACK is ever written', async () => {
    setAckCapable(true);
    invokeMock.mockImplementation((cmd: string) => {
      if (cmd === 'osc_send') return Promise.resolve({ bytes_sent: 8 });
      // read_ack always rejects → poller never finds a record.
      return Promise.reject(new Error('no ack yet'));
    });
    await expect(sendMutation('setTempo', arg.f(120))).rejects.toThrow(/did not acknowledge/);
  });
});
