import { describe, it, expect, vi } from 'vitest';

const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn().mockResolvedValue(undefined) }));
vi.mock('@/ableton/osc', () => ({
  send: sendMock,
  sendMutation: (verb: string, ...args: unknown[]) => sendMock(`/aura/${verb}`, ...args),
  setAckCapable: () => {},
  arg: {
    i: (v: number) => ({ kind: 'Int', value: v }),
    f: (v: number) => ({ kind: 'Float', value: v }),
    s: (v: string) => ({ kind: 'Str', value: v }),
    b: (v: boolean) => ({ kind: 'Bool', value: v }),
  },
}));

import { lookupSpv, applySpvEntry, __MAPPING__ } from '@/ableton/spv-mapping';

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

  it('applySpvEntry resolves a word with no curated chain via the generic fallback', async () => {
    sendMock.mockClear();
    // "vinyl" exists in the SPV vocabulary (eq + saturate + chorus) but has no
    // hand-curated MAPPING entry — the fallback must synthesize a real chain.
    await applySpvEntry(1, 'vinyl', 'bass');
    const loads = sendMock.mock.calls.filter((c) => c[0] === '/aura/loadDevice');
    const devices = loads.map((c) => c[2]?.value);
    expect(devices).toContain('EQ Eight');
    expect(devices).toContain('Saturator');
    // and it sets at least one device param
    expect(sendMock.mock.calls.some((c) => c[0] === '/aura/setDeviceParam')).toBe(true);
  });

  describe('expanded mapping coverage', () => {
    it('mapping has at least 25 entries', () => {
      expect(Object.keys(__MAPPING__).length).toBeGreaterThanOrEqual(25);
    });

    it('every entry has at least one loadDevice action', () => {
      for (const [k, actions] of Object.entries(__MAPPING__)) {
        const hasLoad = actions.some((a) => a.kind === 'loadDevice');
        expect(hasLoad, `entry "${k}" must have at least one loadDevice action`).toBe(true);
      }
    });

    it('every setDeviceParam targets a device that was previously loaded in the chain', () => {
      for (const [k, actions] of Object.entries(__MAPPING__)) {
        const loaded = new Set<string>();
        for (const a of actions) {
          if (a.kind === 'loadDevice') {
            loaded.add(a.deviceName);
          } else if (a.kind === 'setDeviceParam') {
            expect(
              loaded.has(a.deviceName),
              `entry "${k}" sets param on "${a.deviceName}" before loading it`,
            ).toBe(true);
          }
        }
      }
    });

    it('covers high-value drum descriptors', () => {
      for (const w of ['tight', 'fat', 'crispy', 'snappy', 'muddy', 'roomy']) {
        expect(lookupSpv(w, 'drums'), `missing ${w}@drums`).not.toBeNull();
      }
    });

    it('covers high-value bass descriptors', () => {
      for (const w of ['punchy', 'subby', 'growly', 'round', 'fat']) {
        expect(lookupSpv(w, 'bass'), `missing ${w}@bass`).not.toBeNull();
      }
    });

    it('covers wildcard descriptors usable across any context', () => {
      for (const w of [
        'narrow',
        'dark',
        'bright',
        'spacey',
        'gated',
        'pumping',
        'dub',
        'slapback',
        'cathedral',
        'distant',
        'crunchy',
        'aggressive',
        'subtle',
      ]) {
        expect(lookupSpv(w, 'anything'), `missing ${w}@*`).not.toBeNull();
      }
    });
  });
});
