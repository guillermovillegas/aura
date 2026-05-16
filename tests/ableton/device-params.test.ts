import { describe, it, expect, beforeEach, vi } from 'vitest';

const invokeMock = vi.fn();

vi.mock('@tauri-apps/api/core', () => ({
  invoke: (...args: unknown[]) => invokeMock(...args),
}));

import { FALLBACK, findParam, loadParamTable, _resetParamCache } from '@/ableton/device-params';

describe('device-params', () => {
  beforeEach(() => {
    invokeMock.mockReset();
    _resetParamCache();
  });

  it('returns FALLBACK when the probe command rejects', async () => {
    invokeMock.mockRejectedValueOnce(new Error('param probe not yet run'));
    const table = await loadParamTable();
    expect(table).toBe(FALLBACK);
    expect(invokeMock).toHaveBeenCalledWith('read_param_probe');
  });

  it('returns probe devices when read_param_probe succeeds', async () => {
    const devices = {
      Saturator: [{ name: 'Drive', min: -36, max: 36, default: 0 }],
    };
    invokeMock.mockResolvedValueOnce({
      devices,
      source_path: '/Users/test/Music/Ableton/aura-probe.json',
    });
    const table = await loadParamTable();
    expect(table).toEqual(devices);
    expect(table).not.toBe(FALLBACK);
  });

  it('caches the first successful result and skips re-invoking', async () => {
    invokeMock.mockResolvedValueOnce({
      devices: { Reverb: [{ name: 'Dry/Wet', min: 0, max: 1, default: 0.4 }] },
      source_path: '/x',
    });
    await loadParamTable();
    await loadParamTable();
    expect(invokeMock).toHaveBeenCalledTimes(1);
  });

  it('caches FALLBACK on failure and does not retry the probe', async () => {
    invokeMock.mockRejectedValueOnce(new Error('boom'));
    const first = await loadParamTable();
    const second = await loadParamTable();
    expect(first).toBe(FALLBACK);
    expect(second).toBe(FALLBACK);
    expect(invokeMock).toHaveBeenCalledTimes(1);
  });

  it('findParam returns matching ParamSpec by exact name', () => {
    const spec = findParam(FALLBACK, 'Saturator', 'Drive');
    expect(spec).toEqual({ name: 'Drive', min: -36, max: 36, default: 0 });
  });

  it('findParam returns null for unknown device', () => {
    expect(findParam(FALLBACK, 'Nonexistent', 'Drive')).toBeNull();
  });

  it('findParam returns null for unknown param', () => {
    expect(findParam(FALLBACK, 'Saturator', 'Not A Real Param')).toBeNull();
  });
});
