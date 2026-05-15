import { describe, it, expect, vi } from 'vitest';

const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn().mockResolvedValue(undefined) }));
vi.mock('@/ableton/osc', () => ({
  send: sendMock,
  arg: {
    i: (v: number) => ({ kind: 'Int', value: v }),
    f: (v: number) => ({ kind: 'Float', value: v }),
    s: (v: string) => ({ kind: 'Str', value: v }),
    b: (v: boolean) => ({ kind: 'Bool', value: v }),
  },
}));

import { lookupSpv, applySpvEntry } from '@/ableton/spv-mapping';

describe('SPV → Ableton mapping', () => {
  it('lookupSpv finds direct context match', () => {
    const actions = lookupSpv('warm', 'bass');
    expect(actions).not.toBeNull();
    expect(actions?.[0].kind).toBe('loadDevice');
  });

  it('lookupSpv falls back to wildcard context', () => {
    const actions = lookupSpv('wide', 'drums');
    expect(actions).not.toBeNull();
    expect(actions?.[0]).toEqual({ kind: 'loadDevice', deviceName: 'Utility' });
  });

  it('lookupSpv returns null for unknown word', () => {
    expect(lookupSpv('nonsense', 'bass')).toBeNull();
  });

  it('applySpvEntry sends one OSC call per action', async () => {
    sendMock.mockClear();
    await applySpvEntry(2, 'warm', 'bass');
    // 'warm@bass' has 7 actions
    expect(sendMock).toHaveBeenCalledTimes(7);
    // First call should be loadDevice
    expect(sendMock.mock.calls[0][0]).toBe('/aura/loadDevice');
  });

  it('applySpvEntry throws for unknown entry', async () => {
    await expect(applySpvEntry(0, 'nonsense', 'bass')).rejects.toThrow(/not found/);
  });
});
