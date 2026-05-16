import { describe, it, expect, vi } from 'vitest';

const { sendMock } = vi.hoisted(() => ({
  sendMock: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('@/ableton/osc', () => ({
  send: sendMock,
  arg: {
    i: (v: number) => ({ kind: 'Int', value: v }),
    f: (v: number) => ({ kind: 'Float', value: v }),
    s: (v: string) => ({ kind: 'Str', value: v }),
    b: (v: boolean) => ({ kind: 'Bool', value: v }),
  },
}));
vi.mock('@/ableton/spv-mapping', () => ({
  applySpvEntry: vi.fn().mockResolvedValue(undefined),
}));

import { TOOLS, applyToolCall } from '@/ableton/tools';

describe('LOM tool surface', () => {
  it('exposes the v1 tool set', () => {
    const names = TOOLS.map((t) => t.name);
    expect(names).toContain('setTempo');
    expect(names).toContain('setKey');
    expect(names).toContain('createMidiTrack');
    expect(names).toContain('loadDevice');
    expect(names).toContain('setDeviceParam');
    expect(names).toContain('applySpv');
    expect(names).toContain('findSample');
    expect(names).toContain('dropSample');
  });

  it('dropSample sends /aura/dropSample with path string and track index', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'dropSample',
      input: { path: '/Users/me/kick.wav', trackIndex: 3 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/dropSample',
      { kind: 'Str', value: '/Users/me/kick.wav' },
      { kind: 'Int', value: 3 },
    );
  });

  it('setTempo sends /aura/setTempo with a float', async () => {
    sendMock.mockClear();
    await applyToolCall({ name: 'setTempo', input: { bpm: 90 } });
    expect(sendMock).toHaveBeenCalledWith('/aura/setTempo', { kind: 'Float', value: 90 });
  });

  it('setMixer encodes only the partial fields provided', async () => {
    sendMock.mockClear();
    await applyToolCall({ name: 'setMixer', input: { trackIndex: 2, volume: -3 } });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/setMixer',
      { kind: 'Int', value: 2 },
      { kind: 'Str', value: 'volume' },
      { kind: 'Float', value: -3 },
    );
  });

  it('unknown tool throws', async () => {
    await expect(applyToolCall({ name: 'nope', input: {} })).rejects.toThrow(/Unknown tool/);
  });
});
