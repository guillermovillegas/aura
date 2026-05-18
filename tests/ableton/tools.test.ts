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

import { TOOLS, applyToolCall, encodeNoteArgs } from '@/ableton/tools';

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

  it('exposes the new MIDI/transport tool surface', () => {
    const names = TOOLS.map((t) => t.name);
    expect(names).toContain('listTracks');
    expect(names).toContain('createMidiClip');
    expect(names).toContain('writeMidiNotes');
    expect(names).toContain('setClipLoop');
    expect(names).toContain('armTrack');
    expect(names).toContain('launchClip');
    expect(names).toContain('launchScene');
    expect(names).toContain('setSidechainSource');
  });

  it('encodeNoteArgs produces [count, p, s, d, v, ...] flat payload', () => {
    const out = encodeNoteArgs([
      { pitch: 60, startBeat: 0, durationBeats: 1, velocity: 100 },
      { pitch: 64, startBeat: 1, durationBeats: 0.5, velocity: 90 },
    ]);
    expect(out).toEqual([
      { kind: 'Int', value: 2 },
      { kind: 'Int', value: 60 },
      { kind: 'Float', value: 0 },
      { kind: 'Float', value: 1 },
      { kind: 'Int', value: 100 },
      { kind: 'Int', value: 64 },
      { kind: 'Float', value: 1 },
      { kind: 'Float', value: 0.5 },
      { kind: 'Int', value: 90 },
    ]);
  });

  it('createMidiClip sends /aura/createMidiClip with i,i,f', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'createMidiClip',
      input: { trackIndex: 1, sceneIndex: 2, lengthBeats: 4 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/createMidiClip',
      { kind: 'Int', value: 1 },
      { kind: 'Int', value: 2 },
      { kind: 'Float', value: 4 },
    );
  });

  it('writeMidiNotes sends track, scene, then encoded notes payload', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'writeMidiNotes',
      input: {
        trackIndex: 0,
        sceneIndex: 0,
        notes: [{ pitch: 60, startBeat: 0, durationBeats: 1, velocity: 100 }],
      },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/writeMidiNotes',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 1 },
      { kind: 'Int', value: 60 },
      { kind: 'Float', value: 0 },
      { kind: 'Float', value: 1 },
      { kind: 'Int', value: 100 },
    );
  });

  it('armTrack sends /aura/armTrack with int + bool', async () => {
    sendMock.mockClear();
    await applyToolCall({ name: 'armTrack', input: { trackIndex: 2, armed: true } });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/armTrack',
      { kind: 'Int', value: 2 },
      { kind: 'Bool', value: true },
    );
  });

  it('launchScene sends /aura/launchScene with the scene index', async () => {
    sendMock.mockClear();
    await applyToolCall({ name: 'launchScene', input: { sceneIndex: 3 } });
    expect(sendMock).toHaveBeenCalledWith('/aura/launchScene', { kind: 'Int', value: 3 });
  });

  it('setClipLoop sends loop boolean and only includes start/length when provided', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'setClipLoop',
      input: { trackIndex: 0, sceneIndex: 0, loop: true, startBeat: 0, lengthBeats: 4 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/setClipLoop',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Bool', value: true },
      { kind: 'Float', value: 0 },
      { kind: 'Float', value: 4 },
    );
  });

  it('setSidechainSource sends three ints', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'setSidechainSource',
      input: { targetTrackIndex: 1, deviceIndex: 0, sourceTrackIndex: 2 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/setSidechainSource',
      { kind: 'Int', value: 1 },
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 2 },
    );
  });

  it('exposes preset/sample tools', () => {
    const names = TOOLS.map((t) => t.name);
    expect(names).toContain('listLivePresets');
    expect(names).toContain('loadLivePreset');
    expect(names).toContain('loadSampleIntoDrumPad');
  });

  it('loadLivePreset sends /aura/loadLivePreset with trackIndex + path', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'loadLivePreset',
      input: { trackIndex: 2, presetPath: '/Lib/Bass/Sub.adv' },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/loadLivePreset',
      { kind: 'Int', value: 2 },
      { kind: 'Str', value: '/Lib/Bass/Sub.adv' },
    );
  });

  it('loadSampleIntoDrumPad sends /aura/loadSampleIntoDrumPad with four args', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'loadSampleIntoDrumPad',
      input: {
        trackIndex: 0,
        deviceIndex: 0,
        padMidi: 36,
        samplePath: '/Samples/kick.wav',
      },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/loadSampleIntoDrumPad',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 36 },
      { kind: 'Str', value: '/Samples/kick.wav' },
    );
  });

  it('listLivePresets is a read-only no-op on the OSC channel', async () => {
    sendMock.mockClear();
    await applyToolCall({ name: 'listLivePresets', input: { query: 'sub bass' } });
    expect(sendMock).not.toHaveBeenCalled();
  });

  it('exposes verifyTrack tool in TOOLS', () => {
    const names = TOOLS.map((t) => t.name);
    expect(names).toContain('verifyTrack');
    const verify = TOOLS.find((t) => t.name === 'verifyTrack');
    expect(verify).toBeTruthy();
    const schema = verify!.input_schema as {
      properties: Record<string, unknown>;
      required: string[];
    };
    expect(schema.required).toEqual(['trackIndex']);
    expect(schema.properties.trackIndex).toBeTruthy();
    expect(schema.properties.sceneCap).toBeTruthy();
  });

  it('verifyTrack is a read-only no-op on the OSC channel via applyToolCall', async () => {
    // Read-only tools return without sending; chat.ts handles them inline.
    sendMock.mockClear();
    await applyToolCall({ name: 'verifyTrack', input: { trackIndex: 0 } });
    expect(sendMock).not.toHaveBeenCalled();
  });

  it('unknown tool throws', async () => {
    await expect(applyToolCall({ name: 'nope', input: {} })).rejects.toThrow(/Unknown tool/);
  });
});
