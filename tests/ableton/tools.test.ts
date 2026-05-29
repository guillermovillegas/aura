import { describe, it, expect, vi } from 'vitest';

const { sendMock } = vi.hoisted(() => ({
  sendMock: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('@/ableton/osc', () => ({
  send: sendMock,
  // sendMutation re-adds the /aura/ prefix the production wrapper strips, so
  // existing assertions on '/aura/<verb>' payloads stay valid. The ACK path
  // itself is exercised in osc + dispatch tests, not here.
  sendMutation: (verb: string, ...args: unknown[]) => sendMock(`/aura/${verb}`, ...args),
  setAckCapable: () => {},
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

  it('setDeviceParam sends /aura/setDeviceParam with deviceName (not deviceIndex)', async () => {
    // Regression: the Max helper resolves devices by name (see
    // live-api-helper.js setDeviceParam(trackIdx, deviceName, paramName,
    // value)), so the OSC payload must carry the name string in position
    // 1, not an integer slot index. The TS schema, dispatcher, and Max
    // helper must agree on this shape.
    sendMock.mockClear();
    await applyToolCall({
      name: 'setDeviceParam',
      input: { trackIndex: 0, deviceName: 'EQ Eight', paramName: 'Frequency', value: 200 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/setDeviceParam',
      { kind: 'Int', value: 0 },
      { kind: 'Str', value: 'EQ Eight' },
      { kind: 'Str', value: 'Frequency' },
      { kind: 'Float', value: 200 },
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

  it('exposes the new composition / organization tool surface', () => {
    const names = TOOLS.map((t) => t.name);
    expect(names).toContain('applyGroove');
    expect(names).toContain('quantizeClip');
    expect(names).toContain('writeAutomation');
    expect(names).toContain('mapMacroToParam');
    expect(names).toContain('createReturnTrack');
    expect(names).toContain('setSend');
    expect(names).toContain('groupTracks');
    expect(names).toContain('setTrackColor');
    expect(names).toContain('renameTrack');
    expect(names).toContain('renameScene');
    expect(names).toContain('setTimeSignature');
    expect(names).toContain('duplicateClip');
    expect(names).toContain('captureMidi');
    expect(names).toContain('showView');
  });

  it('every tool has an Anthropic-compatible JSON schema', () => {
    for (const t of TOOLS) {
      expect(typeof t.name).toBe('string');
      expect(typeof t.description).toBe('string');
      expect(t.input_schema).toBeTruthy();
      expect((t.input_schema as Record<string, unknown>).type).toBe('object');
    }
  });

  it('applyGroove sends required args and appends optional axes as label/value pairs', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'applyGroove',
      input: {
        trackIndex: 1,
        sceneIndex: 0,
        grooveName: 'MPC 16 Swing 58',
        amount: 0.7,
        timing: 0.5,
      },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/applyGroove',
      { kind: 'Int', value: 1 },
      { kind: 'Int', value: 0 },
      { kind: 'Str', value: 'MPC 16 Swing 58' },
      { kind: 'Float', value: 0.7 },
      { kind: 'Str', value: 'timing' },
      { kind: 'Float', value: 0.5 },
    );
  });

  it('quantizeClip omits swing when not provided', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'quantizeClip',
      input: { trackIndex: 0, sceneIndex: 0, gridDivision: '1/16', amount: 1 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/quantizeClip',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Str', value: '1/16' },
      { kind: 'Float', value: 1 },
    );
  });

  it('quantizeClip appends swingPercent when supplied', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'quantizeClip',
      input: {
        trackIndex: 0,
        sceneIndex: 0,
        gridDivision: '1/16',
        amount: 1,
        swingPercent: 58,
      },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/quantizeClip',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Str', value: '1/16' },
      { kind: 'Float', value: 1 },
      { kind: 'Float', value: 58 },
    );
  });

  it('writeAutomation flattens points into a t/v/curve payload', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'writeAutomation',
      input: {
        trackIndex: 0,
        sceneIndex: 0,
        deviceIndex: 1,
        paramName: 'Frequency',
        points: [
          { time: 0, value: 200, curve: 'linear' },
          { time: 4, value: 8000 },
        ],
      },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/writeAutomation',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 1 },
      { kind: 'Str', value: 'Frequency' },
      { kind: 'Int', value: 2 },
      { kind: 'Float', value: 0 },
      { kind: 'Float', value: 200 },
      { kind: 'Str', value: 'linear' },
      { kind: 'Float', value: 4 },
      { kind: 'Float', value: 8000 },
      { kind: 'Str', value: 'linear' },
    );
  });

  it('mapMacroToParam sends six positional args', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'mapMacroToParam',
      input: {
        trackIndex: 0,
        rackDeviceIndex: 0,
        paramTrackIndex: 0,
        paramDeviceIndex: 1,
        paramName: 'Cutoff',
        macroIndex: 1,
      },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/mapMacroToParam',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 1 },
      { kind: 'Str', value: 'Cutoff' },
      { kind: 'Int', value: 1 },
    );
  });

  it('createReturnTrack and setSend route correctly', async () => {
    sendMock.mockClear();
    await applyToolCall({ name: 'createReturnTrack', input: { name: 'Reverb' } });
    expect(sendMock).toHaveBeenCalledWith('/aura/createReturnTrack', {
      kind: 'Str',
      value: 'Reverb',
    });
    sendMock.mockClear();
    await applyToolCall({
      name: 'setSend',
      input: { trackIndex: 2, returnIndex: 0, db: -6 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/setSend',
      { kind: 'Int', value: 2 },
      { kind: 'Int', value: 0 },
      { kind: 'Float', value: -6 },
    );
  });

  it('groupTracks packs the count + indices flat', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'groupTracks',
      input: { trackIndices: [0, 1, 2], groupName: 'Drums' },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/groupTracks',
      { kind: 'Str', value: 'Drums' },
      { kind: 'Int', value: 3 },
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 1 },
      { kind: 'Int', value: 2 },
    );
  });

  it('setTrackColor sends int when color is a number, str when hex', async () => {
    sendMock.mockClear();
    await applyToolCall({ name: 'setTrackColor', input: { trackIndex: 0, color: 14 } });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/setTrackColor',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 14 },
    );
    sendMock.mockClear();
    await applyToolCall({
      name: 'setTrackColor',
      input: { trackIndex: 0, color: '#FF8800' },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/setTrackColor',
      { kind: 'Int', value: 0 },
      { kind: 'Str', value: '#FF8800' },
    );
  });

  it('renameTrack and renameScene route correctly', async () => {
    sendMock.mockClear();
    await applyToolCall({ name: 'renameTrack', input: { trackIndex: 1, name: 'Bass' } });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/renameTrack',
      { kind: 'Int', value: 1 },
      { kind: 'Str', value: 'Bass' },
    );
    sendMock.mockClear();
    await applyToolCall({ name: 'renameScene', input: { sceneIndex: 0, name: 'Intro' } });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/renameScene',
      { kind: 'Int', value: 0 },
      { kind: 'Str', value: 'Intro' },
    );
  });

  it('setTimeSignature sends two ints', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'setTimeSignature',
      input: { numerator: 6, denominator: 8 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/setTimeSignature',
      { kind: 'Int', value: 6 },
      { kind: 'Int', value: 8 },
    );
  });

  it('duplicateClip sends four ints', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'duplicateClip',
      input: { srcTrack: 0, srcScene: 0, dstTrack: 0, dstScene: 1 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/duplicateClip',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 1 },
    );
  });

  it('captureMidi sends with no args', async () => {
    sendMock.mockClear();
    await applyToolCall({ name: 'captureMidi', input: {} });
    expect(sendMock).toHaveBeenCalledWith('/aura/captureMidi');
  });

  it('showView sends the view name', async () => {
    sendMock.mockClear();
    await applyToolCall({ name: 'showView', input: { viewName: 'Arrangement' } });
    expect(sendMock).toHaveBeenCalledWith('/aura/showView', {
      kind: 'Str',
      value: 'Arrangement',
    });
  });

  it('exposes the new arrangement / clip-transform / drumkit tool surface', () => {
    const names = TOOLS.map((t) => t.name);
    expect(names).toContain('dragClipToArrangement');
    expect(names).toContain('addArrangementLocator');
    expect(names).toContain('recordIntoSession');
    expect(names).toContain('wrapInRack');
    expect(names).toContain('setClipName');
    expect(names).toContain('setClipColor');
    expect(names).toContain('transposeClip');
    expect(names).toContain('scaleClipVelocities');
    expect(names).toContain('reverseClip');
    expect(names).toContain('freezeTrack');
    expect(names).toContain('flattenTrack');
    expect(names).toContain('buildDrumKit');
  });

  it('dragClipToArrangement sends four args including a float time', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'dragClipToArrangement',
      input: { srcTrackIndex: 0, srcSceneIndex: 0, targetTrackIndex: 1, targetTime: 8.5 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/dragClipToArrangement',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 1 },
      { kind: 'Float', value: 8.5 },
    );
  });

  it('addArrangementLocator sends float time + string name', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'addArrangementLocator',
      input: { time: 16, name: 'Drop' },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/addArrangementLocator',
      { kind: 'Float', value: 16 },
      { kind: 'Str', value: 'Drop' },
    );
  });

  it('recordIntoSession sends three ints', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'recordIntoSession',
      input: { trackIndex: 2, sceneIndex: 0, bars: 4 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/recordIntoSession',
      { kind: 'Int', value: 2 },
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 4 },
    );
  });

  it('wrapInRack sends two ints', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'wrapInRack',
      input: { trackIndex: 0, deviceIndex: 1 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/wrapInRack',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 1 },
    );
  });

  it('setClipName sends track + scene + string', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'setClipName',
      input: { trackIndex: 1, sceneIndex: 2, name: 'Verse' },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/setClipName',
      { kind: 'Int', value: 1 },
      { kind: 'Int', value: 2 },
      { kind: 'Str', value: 'Verse' },
    );
  });

  it('setClipColor accepts int color index and hex string', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'setClipColor',
      input: { trackIndex: 0, sceneIndex: 0, color: 7 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/setClipColor',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 7 },
    );
    sendMock.mockClear();
    await applyToolCall({
      name: 'setClipColor',
      input: { trackIndex: 0, sceneIndex: 0, color: '#00AAFF' },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/setClipColor',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Str', value: '#00AAFF' },
    );
  });

  it('transposeClip sends int semitones', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'transposeClip',
      input: { trackIndex: 0, sceneIndex: 0, semitones: 12 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/transposeClip',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 12 },
    );
  });

  it('scaleClipVelocities sends float factor', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'scaleClipVelocities',
      input: { trackIndex: 0, sceneIndex: 0, factor: 0.75 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/scaleClipVelocities',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
      { kind: 'Float', value: 0.75 },
    );
  });

  it('reverseClip sends track + scene', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'reverseClip',
      input: { trackIndex: 0, sceneIndex: 0 },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/reverseClip',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 0 },
    );
  });

  it('freezeTrack and flattenTrack send the track index', async () => {
    sendMock.mockClear();
    await applyToolCall({ name: 'freezeTrack', input: { trackIndex: 3 } });
    expect(sendMock).toHaveBeenCalledWith('/aura/freezeTrack', { kind: 'Int', value: 3 });
    sendMock.mockClear();
    await applyToolCall({ name: 'flattenTrack', input: { trackIndex: 3 } });
    expect(sendMock).toHaveBeenCalledWith('/aura/flattenTrack', { kind: 'Int', value: 3 });
  });

  it('buildDrumKit packs only the provided sample roles in canonical order', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'buildDrumKit',
      input: {
        trackIndex: 2,
        samples: {
          kick: '/k.wav',
          snare: '/s.wav',
          closedHat: '/ch.wav',
          // openHat omitted to verify subset behavior
        },
      },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/buildDrumKit',
      { kind: 'Int', value: 2 },
      { kind: 'Int', value: 3 },
      { kind: 'Str', value: 'kick' },
      { kind: 'Str', value: '/k.wav' },
      { kind: 'Str', value: 'snare' },
      { kind: 'Str', value: '/s.wav' },
      { kind: 'Str', value: 'closedHat' },
      { kind: 'Str', value: '/ch.wav' },
    );
  });

  it('buildDrumKit ignores roles that are not strings', async () => {
    sendMock.mockClear();
    await applyToolCall({
      name: 'buildDrumKit',
      input: {
        trackIndex: 0,
        samples: { kick: '/k.wav', snare: 42 as unknown as string, clap: '' },
      },
    });
    expect(sendMock).toHaveBeenCalledWith(
      '/aura/buildDrumKit',
      { kind: 'Int', value: 0 },
      { kind: 'Int', value: 1 },
      { kind: 'Str', value: 'kick' },
      { kind: 'Str', value: '/k.wav' },
    );
  });
});

describe('production-recipe → tool call shape', () => {
  it('opToToolCall emits setDeviceParam with deviceName matching the schema', async () => {
    const { opToToolCall } = await import('@/agent/production-recipes');
    const call = opToToolCall(
      {
        verb: 'setDeviceParam',
        raw: '',
        params: { device: 'EQ Eight', param: 'Frequency', value: '200' },
      },
      0,
      1,
    );
    expect(call).not.toBeNull();
    expect(call!.toolName).toBe('setDeviceParam');
    expect(call!.toolInput).toEqual({
      trackIndex: 0,
      deviceName: 'EQ Eight',
      paramName: 'Frequency',
      value: 200,
    });
    expect(call!.toolInput).not.toHaveProperty('deviceIndex');
  });
});
