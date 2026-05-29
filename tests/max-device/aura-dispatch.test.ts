import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';

// Build a fake LiveAPI surface in module scope and load the V8 scripts under
// a Node `vm` context so we can mock the Max-injected globals. The source
// files themselves are written for the Max V8 runtime (no ESM `export`),
// so they cannot be `import`-ed directly by vitest.
const created = new Map<string, FakeApi>();

class FakeApi {
  path: string;
  props: Record<string, unknown> = {};
  countMap: Record<string, number> = {};
  id = 1;
  constructor(_cb: unknown, path: string) {
    // Reuse the existing fake for a given path so multiple `new LiveAPI(null,
    // <same path>)` calls in production code share state (mirrors Live's
    // LOM, where the path identifies the object, not the wrapper).
    const existing = created.get(path);
    if (existing) {
      this.path = existing.path;
      this.props = existing.props;
      this.countMap = existing.countMap;
      this.id = existing.id;
      return existing;
    }
    this.path = path;
    created.set(path, this);
  }
  get(prop: string) {
    return [this.props[prop]];
  }
  set(prop: string, v: unknown) {
    this.props[prop] = v;
  }
  calls: Array<{ method: string; args: unknown[] }> = [];
  // Tests can pre-seed return values for specific call methods (e.g.
  // get_notes_extended). FakeApi.call returns callReturns[method] when set.
  callReturns: Record<string, unknown> = {};
  call(method: string, ...args: unknown[]): unknown {
    this.calls.push({ method, args });
    if (method === 'create_midi_track')
      this.countMap['tracks'] = (this.countMap['tracks'] ?? 0) + 1;
    if (method === 'create_audio_track')
      this.countMap['tracks'] = (this.countMap['tracks'] ?? 0) + 1;
    if (method === 'insert_device')
      this.countMap['devices'] = (this.countMap['devices'] ?? 0) + 1;
    if (Object.prototype.hasOwnProperty.call(this.callReturns, method)) {
      return this.callReturns[method];
    }
    return undefined;
  }
  getcount(prop: string) {
    return this.countMap[prop] ?? 0;
  }
}

interface HelperApi {
  setTempo: (bpm: number) => void;
  setKey: (root: string, mode: string) => void;
  createMidiTrack: (name?: string) => number | null;
  createAudioTrack: (name?: string) => number | null;
  selectTrack: (id: number) => unknown;
  loadDevice: (trackIdx: number, deviceName: string) => number | null;
  setDeviceParam: (
    trackIdx: number,
    deviceName: string,
    paramName: string,
    value: number,
  ) => void;
  setMixer: (trackIdx: number, kvPairs: unknown[]) => void;
  dropSample: (path: string, trackIdx: number) => void;
  findDeviceIndex: (trackIdx: number, deviceName: string) => number;
  listTracks: () => unknown[] | null;
  buildTrackList: () => unknown[];
  verifyTrack: (trackIdx: number, sceneCap?: number) => unknown;
  createMidiClip: (trackIdx: number, sceneIdx: number, lengthBeats: number) => void;
  writeMidiNotes: (trackIdx: number, sceneIdx: number, args: unknown[]) => void;
  decodeNoteArgs: (args: unknown[]) => Array<{
    pitch: number;
    start_time: number;
    duration: number;
    velocity: number;
    mute: number;
  }>;
  setClipLoop: (
    trackIdx: number,
    sceneIdx: number,
    loop: boolean,
    startBeat?: number,
    lengthBeats?: number,
  ) => void;
  armTrack: (trackIdx: number, armed: boolean) => void;
  launchClip: (trackIdx: number, sceneIdx: number) => void;
  launchScene: (sceneIdx: number) => void;
  setSidechainSource: (
    targetTrackIdx: number,
    deviceIdx: number,
    sourceTrackIdx: number,
  ) => void;
  findParamIndex: (trackIdx: number, deviceIdx: number, paramName: string) => number;
  transposeNotes: (
    notes: Array<{ pitch: number; start_time: number; duration: number; velocity: number }>,
    semitones: number,
  ) => Array<{ pitch: number; start_time: number; duration: number; velocity: number; mute: number }>;
  scaleVelocities: (
    notes: Array<{ pitch: number; start_time: number; duration: number; velocity: number }>,
    factor: number,
  ) => Array<{ pitch: number; start_time: number; duration: number; velocity: number; mute: number }>;
  reverseNotes: (
    notes: Array<{ pitch: number; start_time: number; duration: number; velocity: number }>,
    clipLength: number,
  ) => Array<{ pitch: number; start_time: number; duration: number; velocity: number; mute: number }>;
  DRUM_PAD_MAP: Record<string, number>;
  setClipName: (trackIdx: number, sceneIdx: number, name: string) => boolean | null;
  freezeTrack: (trackIdx: number) => unknown;
  flattenTrack: (trackIdx: number) => unknown;
  buildDrumKit: (trackIdx: number, kv: unknown[]) => unknown;
  alignDrumPadNoteOut: (trackIdx: number, deviceIdx: number, padMidi: number) => unknown;
}

interface DispatchApi {
  dispatch: (tool: string, ...args: unknown[]) => void;
}

const HELPER_PATH = resolve(__dirname, '../../max-device/aura-extensions/live-api-helper.js');
const DISPATCH_PATH = resolve(__dirname, '../../max-device/aura-extensions/aura-dispatch.js');

function loadHelper(postSpy: (s: string) => void): HelperApi {
  const src = readFileSync(HELPER_PATH, 'utf8');
  const module = { exports: {} as { helper?: HelperApi } };
  const sandbox: Record<string, unknown> = {
    LiveAPI: FakeApi,
    post: postSpy,
    module,
    exports: module.exports,
    console,
  };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox, { filename: HELPER_PATH });
  const exported = module.exports as { helper?: HelperApi };
  if (!exported.helper) throw new Error('helper not exported');
  return exported.helper;
}

function loadDispatch(postSpy: (s: string) => void, outletSpy: (...a: unknown[]) => void): {
  api: DispatchApi;
  helper: HelperApi;
} {
  const src = readFileSync(DISPATCH_PATH, 'utf8');
  const helperSrc = readFileSync(HELPER_PATH, 'utf8');
  const helperModule = { exports: {} as { helper?: HelperApi } };
  const helperSandbox: Record<string, unknown> = {
    LiveAPI: FakeApi,
    post: postSpy,
    outlet: outletSpy,
    module: helperModule,
    exports: helperModule.exports,
    console,
  };
  vm.createContext(helperSandbox);
  vm.runInContext(helperSrc, helperSandbox, { filename: HELPER_PATH });

  const dispatchModule = { exports: {} as { dispatch?: DispatchApi['dispatch'] } };
  const sandbox: Record<string, unknown> = {
    LiveAPI: FakeApi,
    post: postSpy,
    outlet: outletSpy,
    require: (spec: string) => {
      if (spec === './live-api-helper.js') return helperModule.exports;
      throw new Error('unexpected require: ' + spec);
    },
    module: dispatchModule,
    exports: dispatchModule.exports,
    console,
  };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox, { filename: DISPATCH_PATH });
  const exported = dispatchModule.exports as { dispatch?: DispatchApi['dispatch'] };
  if (!exported.dispatch) throw new Error('dispatch not exported');
  return {
    api: { dispatch: exported.dispatch },
    helper: (helperModule.exports as { helper: HelperApi }).helper,
  };
}

describe('aura-dispatch helper', () => {
  beforeEach(() => created.clear());

  it('setTempo sets live_set tempo', () => {
    const helper = loadHelper(vi.fn());
    helper.setTempo(90);
    expect(created.get('live_set')?.props.tempo).toBe(90);
  });

  it('setKey sets root_note + scale_name + scale_mode for minor', () => {
    const helper = loadHelper(vi.fn());
    helper.setKey('C', 'minor');
    const set = created.get('live_set');
    expect(set?.props.root_note).toBe(0);
    expect(set?.props.scale_name).toBe('Minor');
    expect(set?.props.scale_mode).toBe(1);
  });

  it('setKey defaults to Major when mode is not minor', () => {
    const helper = loadHelper(vi.fn());
    helper.setKey('F#', 'major');
    const set = created.get('live_set');
    expect(set?.props.root_note).toBe(6);
    expect(set?.props.scale_name).toBe('Major');
  });

  it('createMidiTrack creates a track and names it', () => {
    const helper = loadHelper(vi.fn());
    const idx = helper.createMidiTrack('drums');
    expect(idx).toBe(0);
    expect(created.get('live_set tracks 0')?.props.name).toBe('drums');
  });

  it('createAudioTrack creates a track and names it', () => {
    const helper = loadHelper(vi.fn());
    const idx = helper.createAudioTrack('vocals');
    expect(idx).toBe(0);
    expect(created.get('live_set tracks 0')?.props.name).toBe('vocals');
  });

  it('selectTrack writes selected_track on live_set view', () => {
    const helper = loadHelper(vi.fn());
    helper.selectTrack(3);
    expect(created.get('live_set view')?.props.selected_track).toBe('id 3');
  });

  it('loadDevice calls insert_device on track for native devices', () => {
    const helper = loadHelper(vi.fn());
    const result = helper.loadDevice(0, 'EQ Eight');
    // 1 inserted device → returns index 0
    expect(result).toBe(0);
    expect(created.get('live_set tracks 0')?.countMap.devices).toBe(1);
  });

  it('loadDevice falls back to browser walk for unknown devices and logs when not found', () => {
    const postSpy = vi.fn();
    const helper = loadHelper(postSpy);
    const result = helper.loadDevice(0, 'NonExistentDevice');
    expect(result).toBeNull();
    expect(postSpy).toHaveBeenCalled();
  });

  it('setDeviceParam logs when device not found on track', () => {
    const postSpy = vi.fn();
    const helper = loadHelper(postSpy);
    helper.setDeviceParam(0, 'EQ Eight', 'Frequency', 100);
    const calls = postSpy.mock.calls.map((c) => c[0]).join('\n');
    expect(calls).toMatch(/device not on track/);
  });

  it('setMixer writes volume on the mixer_device volume path', () => {
    const helper = loadHelper(vi.fn());
    helper.setMixer(0, ['volume', 0.5]);
    expect(created.get('live_set tracks 0 mixer_device volume')?.props.value).toBe(0.5);
  });

  it('setMixer writes mute/solo on the track itself', () => {
    const helper = loadHelper(vi.fn());
    helper.setMixer(0, ['mute', 1, 'solo', 0]);
    const t = created.get('live_set tracks 0');
    expect(t?.props.mute).toBe(1);
    expect(t?.props.solo).toBe(0);
  });

  it('findDeviceIndex returns -1 when no devices on track', () => {
    const helper = loadHelper(vi.fn());
    expect(helper.findDeviceIndex(0, 'EQ Eight')).toBe(-1);
  });

  it('decodeNoteArgs unpacks the flat OSC payload into Live note dicts', () => {
    const helper = loadHelper(vi.fn());
    const args = [2, 60, 0, 1, 100, 64, 1, 0.5, 90];
    const notes = helper.decodeNoteArgs(args);
    expect(notes).toHaveLength(2);
    expect(notes[0]).toEqual({
      pitch: 60,
      start_time: 0,
      duration: 1,
      velocity: 100,
      mute: 0,
    });
    expect(notes[1].pitch).toBe(64);
    expect(notes[1].duration).toBe(0.5);
  });

  it('decodeNoteArgs handles count of zero and missing data gracefully', () => {
    const helper = loadHelper(vi.fn());
    expect(helper.decodeNoteArgs([])).toEqual([]);
    expect(helper.decodeNoteArgs([0])).toEqual([]);
    // truncated payload — count says 2 but only 1 full note available
    const partial = helper.decodeNoteArgs([2, 60, 0, 1, 100]);
    expect(partial).toHaveLength(1);
  });

  it('buildTrackList returns an entry per track and tags type correctly', () => {
    const helper = loadHelper(vi.fn());
    // Seed two tracks on the live_set fake
    const liveSet = new FakeApi(null, 'live_set');
    liveSet.countMap.tracks = 2;
    liveSet.countMap.return_tracks = 1;
    const t0 = new FakeApi(null, 'live_set tracks 0');
    t0.props.name = 'Drums';
    t0.props.has_midi_input = 1;
    t0.props.arm = 1;
    t0.props.is_visible = 1;
    const t1 = new FakeApi(null, 'live_set tracks 1');
    t1.props.name = 'Pad';
    t1.props.has_midi_input = 0;
    t1.props.arm = 0;
    t1.props.is_visible = 1;
    const r0 = new FakeApi(null, 'live_set return_tracks 0');
    r0.props.name = 'Reverb Send';
    r0.props.has_midi_input = 0;
    const master = new FakeApi(null, 'live_set master_track');
    master.props.name = 'Master';
    master.props.has_midi_input = 0;

    const list = helper.buildTrackList() as Array<{
      index: number;
      name: string;
      type: string;
      hasMidiInput: boolean;
      isArmed: boolean;
    }>;
    expect(list).toHaveLength(4);
    expect(list[0]).toMatchObject({ name: 'Drums', type: 'midi', isArmed: true });
    expect(list[1]).toMatchObject({ name: 'Pad', type: 'audio', isArmed: false });
    expect(list[2].type).toBe('return');
    expect(list[3].type).toBe('main');
  });

  it('createMidiClip calls create_clip on the slot with the right length', () => {
    const helper = loadHelper(vi.fn());
    helper.createMidiClip(0, 1, 8);
    const slot = created.get('live_set tracks 0 clip_slots 1');
    expect(slot?.calls.find((c) => c.method === 'create_clip')?.args).toEqual([8]);
  });

  it('writeMidiNotes creates a clip and writes notes via legacy multi-call API', () => {
    const helper = loadHelper(vi.fn());
    helper.writeMidiNotes(0, 0, [1, 60, 0, 2, 100]);
    const slot = created.get('live_set tracks 0 clip_slots 0');
    expect(slot?.calls.find((c) => c.method === 'create_clip')).toBeTruthy();
    const clip = created.get('live_set tracks 0 clip_slots 0 clip');
    // PRIMARY: legacy multi-call notes API (set_notes via select_all_notes/
    // replace_selected_notes; notes <count>; note <pitch> <start> <dur> <vel>
    // <mute> × N; done). Stable across Live 9-12 in M4L V8 and observed to
    // actually land notes — unlike the add_new_notes dict API which
    // silently returns ok but writes nothing from V8.
    const selectAll = clip?.calls.find((c) => c.method === 'select_all_notes');
    const replaceSelected = clip?.calls.find((c) => c.method === 'replace_selected_notes');
    const notesHeader = clip?.calls.find((c) => c.method === 'notes');
    const noteCalls = clip?.calls.filter((c) => c.method === 'note') ?? [];
    const doneCall = clip?.calls.find((c) => c.method === 'done');
    expect(selectAll).toBeTruthy();
    expect(replaceSelected).toBeTruthy();
    expect(notesHeader?.args[0]).toBe(1);
    expect(noteCalls.length).toBe(1);
    expect(noteCalls[0]?.args[0]).toBe(60);
    expect(doneCall).toBeTruthy();
  });

  it('armTrack writes 0/1 to the track arm prop', () => {
    const helper = loadHelper(vi.fn());
    helper.armTrack(2, true);
    expect(created.get('live_set tracks 2')?.props.arm).toBe(1);
    helper.armTrack(2, false);
    expect(created.get('live_set tracks 2')?.props.arm).toBe(0);
  });

  it('launchClip logs when no clip exists at the slot', () => {
    const postSpy = vi.fn();
    const helper = loadHelper(postSpy);
    helper.launchClip(0, 0);
    const joined = postSpy.mock.calls.map((c) => c[0]).join('');
    expect(joined).toMatch(/no clip at slot/);
  });

  it('launchScene fires the scene at the given index', () => {
    const helper = loadHelper(vi.fn());
    helper.launchScene(5);
    const scene = created.get('live_set scenes 5');
    expect(scene?.calls.some((c) => c.method === 'fire')).toBe(true);
  });

  it('setSidechainSource logs when the device has no sidechain controls', () => {
    const postSpy = vi.fn();
    const helper = loadHelper(postSpy);
    // device exists but has no parameters & no audio_inputs in fake
    new FakeApi(null, 'live_set tracks 0 devices 0');
    helper.setSidechainSource(0, 0, 1);
    const joined = postSpy.mock.calls.map((c) => c[0]).join('');
    expect(joined).toMatch(/sidechain-capable/);
  });

  it('findParamIndex returns -1 when param is missing', () => {
    const helper = loadHelper(vi.fn());
    expect(helper.findParamIndex(0, 0, 'Threshold')).toBe(-1);
  });
});

describe('aura-dispatch routing', () => {
  beforeEach(() => created.clear());

  it('routes ping → /aura/reply pong via outlet', () => {
    const outletSpy = vi.fn();
    const { api } = loadDispatch(vi.fn(), outletSpy);
    api.dispatch('ping');
    expect(outletSpy).toHaveBeenCalledWith(0, ['/aura/reply', 'pong']);
  });

  it('routes setTempo through the helper', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('setTempo', 128);
    expect(created.get('live_set')?.props.tempo).toBe(128);
  });

  it('strips the __rid__ envelope and still applies the verb args', () => {
    const { api, helper } = loadDispatch(vi.fn(), vi.fn());
    const acks: unknown[] = [];
    (helper as unknown as { appendAck: (r: unknown) => void }).appendAck = (r) => acks.push(r);
    api.dispatch('setTempo', '__rid__', 'rid-1', 140);
    // Envelope must not leak into the verb: tempo is the real arg, not '__rid__'.
    expect(created.get('live_set')?.props.tempo).toBe(140);
  });

  it('writes an ok ACK record for a successful acked mutation', () => {
    const { api, helper } = loadDispatch(vi.fn(), vi.fn());
    const acks: Array<Record<string, unknown>> = [];
    (helper as unknown as { appendAck: (r: Record<string, unknown>) => void }).appendAck = (r) =>
      acks.push(r);
    api.dispatch('setTempo', '__rid__', 'rid-ok', 120);
    expect(acks).toHaveLength(1);
    expect(acks[0].requestId).toBe('rid-ok');
    expect(acks[0].verb).toBe('setTempo');
    expect(acks[0].status).toBe('ok');
  });

  it('writes an error ACK with code when a verb reports a soft failure', () => {
    const { api, helper } = loadDispatch(vi.fn(), vi.fn());
    const acks: Array<Record<string, unknown>> = [];
    (helper as unknown as { appendAck: (r: Record<string, unknown>) => void }).appendAck = (r) =>
      acks.push(r);
    // No device on the track → setDeviceParam calls fail('device_not_found').
    api.dispatch('setDeviceParam', '__rid__', 'rid-err', 0, 'EQ Eight', 'Frequency', 100);
    expect(acks).toHaveLength(1);
    expect(acks[0].status).toBe('error');
    expect((acks[0].error as Record<string, unknown>).code).toBe('device_not_found');
  });

  it('writes no ACK record on the legacy (no-envelope) path', () => {
    const { api, helper } = loadDispatch(vi.fn(), vi.fn());
    const acks: unknown[] = [];
    (helper as unknown as { appendAck: (r: unknown) => void }).appendAck = (r) => acks.push(r);
    api.dispatch('setTempo', 100);
    expect(acks).toHaveLength(0);
    expect(created.get('live_set')?.props.tempo).toBe(100);
  });

  it('routes createMidiTrack with a name', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('createMidiTrack', 'bass');
    expect(created.get('live_set tracks 0')?.props.name).toBe('bass');
  });

  it('dropSample selects the target track', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('dropSample', '/tmp/x.wav', 2);
    expect(created.get('live_set view')?.props.selected_track).toBe('id 2');
  });

  it('routes createMidiClip with track + scene + length', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('createMidiClip', 1, 2, 4);
    const slot = created.get('live_set tracks 1 clip_slots 2');
    expect(slot?.calls.some((c) => c.method === 'create_clip')).toBe(true);
  });

  it('routes armTrack with boolean coerced to 0/1', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('armTrack', 0, true);
    expect(created.get('live_set tracks 0')?.props.arm).toBe(1);
  });

  it('routes launchScene by firing live_set scenes N', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('launchScene', 3);
    const scene = created.get('live_set scenes 3');
    expect(scene?.calls.some((c) => c.method === 'fire')).toBe(true);
  });

  it('routes setClipLoop and sets looping/loop_start/loop_end', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    // pre-create the clip so set() targets the right fake
    api.dispatch('setClipLoop', 0, 0, true, 1, 4);
    const clip = created.get('live_set tracks 0 clip_slots 0 clip');
    expect(clip?.props.looping).toBe(1);
    expect(clip?.props.loop_start).toBe(1);
    expect(clip?.props.loop_end).toBe(5);
  });

  it('routes setTimeSignature to live_set numerator/denominator', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('setTimeSignature', 6, 8);
    expect(created.get('live_set')?.props.signature_numerator).toBe(6);
    expect(created.get('live_set')?.props.signature_denominator).toBe(8);
  });

  it('routes renameTrack to track name', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('renameTrack', 2, 'Bass');
    expect(created.get('live_set tracks 2')?.props.name).toBe('Bass');
  });

  it('routes renameScene to scene name', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('renameScene', 0, 'Intro');
    expect(created.get('live_set scenes 0')?.props.name).toBe('Intro');
  });

  it('routes setTrackColor with an int color index', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('setTrackColor', 1, 14);
    expect(created.get('live_set tracks 1')?.props.color_index).toBe(14);
  });

  it('routes setSend via mixer_device sends path', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('setSend', 0, 0, 0);
    const send = created.get('live_set tracks 0 mixer_device sends 0');
    // 0 dB → 0.85 (see dbToSendValue taper)
    expect(send?.props.value).toBeCloseTo(0.85, 5);
  });

  it('routes createReturnTrack and names the new return', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    // Pre-seed return_tracks count to 1 after call so the helper can name idx 0
    const liveSet = new FakeApi(null, 'live_set');
    // Stub create_return_track to bump the counter.
    const orig = liveSet.call.bind(liveSet);
    liveSet.call = (method: string, ...args: unknown[]) => {
      orig(method, ...args);
      if (method === 'create_return_track') {
        liveSet.countMap['return_tracks'] = (liveSet.countMap['return_tracks'] ?? 0) + 1;
      }
    };
    api.dispatch('createReturnTrack', 'Reverb');
    expect(created.get('live_set return_tracks 0')?.props.name).toBe('Reverb');
  });

  it('routes duplicateClip via duplicate_clip_to on the src slot', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('duplicateClip', 0, 0, 0, 1);
    const srcSlot = created.get('live_set tracks 0 clip_slots 0');
    expect(srcSlot?.calls.some((c) => c.method === 'duplicate_clip_to')).toBe(true);
  });

  it('routes showView via live_app view show_view', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('showView', 'Arrangement');
    const v = created.get('live_app view');
    expect(v?.calls.some((c) => c.method === 'show_view' && c.args[0] === 'Arrangement')).toBe(true);
  });

  it('routes captureMidi via live_app action Capture (best-effort)', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('captureMidi');
    const app = created.get('live_app');
    expect(app?.calls.some((c) => c.method === 'action' && c.args[0] === 'Capture')).toBe(true);
  });

  it('routes quantizeClip and calls quantize on the clip', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    // Need a clip to exist; seed it.
    const clip = new FakeApi(null, 'live_set tracks 0 clip_slots 0 clip');
    clip.id = 42;
    api.dispatch('quantizeClip', 0, 0, '1/16', 1);
    expect(clip.calls.some((c) => c.method === 'quantize')).toBe(true);
  });

  it('routes renameScene and applyGroove without throwing on missing clip', () => {
    const postSpy = vi.fn();
    const { api } = loadDispatch(postSpy, vi.fn());
    api.dispatch('applyGroove', 0, 0, 'MPC 16 Swing 58', 0.5);
    // No clip seeded → logs error but does not throw.
    const joined = postSpy.mock.calls.map((c) => c[0]).join('');
    expect(joined).toMatch(/no clip|applyGroove/);
  });

  it('routes verifyTrack → outlet track-info-result with JSON payload', () => {
    const outletSpy = vi.fn();
    const postSpy = vi.fn();
    const { api } = loadDispatch(postSpy, outletSpy);
    // Seed the track so verifyTrack finds it.
    const t = new FakeApi(null, 'live_set tracks 0');
    t.id = 99;
    t.props.name = 'Bass';
    t.props.has_midi_input = 1;
    t.props.arm = 0;
    api.dispatch('verifyTrack', 0, 2);
    const hit = outletSpy.mock.calls.find(
      (c) => c[1] === 'track-info-result',
    );
    if (!hit) {
      // Surface helper diagnostics if the outlet never fired.
      throw new Error(
        'track-info-result outlet missing; post log: ' +
          postSpy.mock.calls.map((c) => c[0]).join(''),
      );
    }
    const json = String(hit[2]);
    const parsed = JSON.parse(json);
    expect(parsed.index).toBe(0);
    expect(parsed.name).toBe('Bass');
    expect(parsed.type).toBe('midi');
    expect(parsed.clipSlots).toHaveLength(2);
  });

  it('loadLivePreset fails loudly when target track is missing', () => {
    const postSpy = vi.fn();
    const { api } = loadDispatch(postSpy, vi.fn());
    // No track seeded → track.id is 1 (FakeApi default) but no real LOM
    // browser tree. The helper should reach the browser walk, fail to find
    // anything, and log — never silently return success.
    api.dispatch('loadLivePreset', 0, '/Users/me/Music/Ableton/Foo.adg');
    const joined = postSpy.mock.calls.map((c) => c[0]).join('');
    expect(joined).toMatch(/loadLivePreset|browser item not found|no track/);
  });

  it('loadLivePreset rejects empty preset basenames before touching the LOM', () => {
    const postSpy = vi.fn();
    const { api } = loadDispatch(postSpy, vi.fn());
    api.dispatch('loadLivePreset', 0, '');
    const joined = postSpy.mock.calls.map((c) => c[0]).join('');
    expect(joined).toMatch(/empty preset basename/);
  });

  it('loadLivePreset does NOT issue the broken load_by_relative_path / load_by_path calls', () => {
    // Regression: previously the function called these non-existent
    // browser methods and returned success. Make sure no such call lands
    // on `live_app browser`.
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('loadLivePreset', 0, '/x/y/Foo.adg');
    const browser = created.get('live_app browser');
    const methods = (browser?.calls ?? []).map((c) => c.method);
    expect(methods).not.toContain('load_by_relative_path');
    expect(methods).not.toContain('load_by_path');
  });

  it('unknown tool name posts an error', () => {
    const postSpy = vi.fn();
    const { api } = loadDispatch(postSpy, vi.fn());
    api.dispatch('definitelyNotATool');
    const joined = postSpy.mock.calls.map((c) => c[0]).join('');
    expect(joined).toMatch(/unknown tool/);
  });

  it('routes freezeTrack to track.freeze', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('freezeTrack', 0);
    const t = created.get('live_set tracks 0');
    expect(t?.calls.some((c) => c.method === 'freeze' || c.method === 'freeze_track')).toBe(true);
  });

  it('routes flattenTrack to track.flatten', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    api.dispatch('flattenTrack', 0);
    const t = created.get('live_set tracks 0');
    expect(t?.calls.some((c) => c.method === 'flatten' || c.method === 'flatten_track')).toBe(
      true,
    );
  });

  it('routes addArrangementLocator and renames the cue point', () => {
    const { api } = loadDispatch(vi.fn(), vi.fn());
    // Seed live_set with one cue point at t=8 so the rename loop finds it.
    const ls = new FakeApi(null, 'live_set');
    ls.countMap.cue_points = 1;
    const cp = new FakeApi(null, 'live_set cue_points 0');
    cp.props.time = 8;
    api.dispatch('addArrangementLocator', 8, 'Drop');
    expect(cp.props.name).toBe('Drop');
  });
});

describe('pure clip transforms', () => {
  beforeEach(() => created.clear());

  it('transposeNotes shifts pitches and clamps to [0,127]', () => {
    const helper = loadHelper(vi.fn());
    const out = helper.transposeNotes(
      [
        { pitch: 60, start_time: 0, duration: 1, velocity: 100 },
        { pitch: 125, start_time: 1, duration: 1, velocity: 90 },
        { pitch: 2, start_time: 2, duration: 1, velocity: 80 },
      ],
      12,
    );
    expect(out[0].pitch).toBe(72);
    expect(out[1].pitch).toBe(127); // clamped
    expect(out[2].pitch).toBe(14);
    // Negative direction also clamps
    const down = helper.transposeNotes(
      [{ pitch: 5, start_time: 0, duration: 1, velocity: 100 }],
      -12,
    );
    expect(down[0].pitch).toBe(0);
  });

  it('scaleVelocities multiplies + clamps to [1,127]', () => {
    const helper = loadHelper(vi.fn());
    const soft = helper.scaleVelocities(
      [{ pitch: 60, start_time: 0, duration: 1, velocity: 100 }],
      0.5,
    );
    expect(soft[0].velocity).toBe(50);
    const hot = helper.scaleVelocities(
      [{ pitch: 60, start_time: 0, duration: 1, velocity: 100 }],
      2,
    );
    expect(hot[0].velocity).toBe(127); // clamped
    const muted = helper.scaleVelocities(
      [{ pitch: 60, start_time: 0, duration: 1, velocity: 50 }],
      0,
    );
    expect(muted[0].velocity).toBe(1); // clamped to min 1, never 0
  });

  it('reverseNotes mirrors notes around clip length', () => {
    const helper = loadHelper(vi.fn());
    const out = helper.reverseNotes(
      [
        { pitch: 60, start_time: 0, duration: 1, velocity: 100 },
        { pitch: 62, start_time: 3, duration: 1, velocity: 100 },
      ],
      4,
    );
    // Note at t=0 (dur 1) → t=3; note at t=3 (dur 1) → t=0
    expect(out[0].start_time).toBe(3);
    expect(out[1].start_time).toBe(0);
    expect(out[0].pitch).toBe(60);
  });

  it('DRUM_PAD_MAP exposes the canonical pad numbers', () => {
    const helper = loadHelper(vi.fn());
    expect(helper.DRUM_PAD_MAP.kick).toBe(36);
    expect(helper.DRUM_PAD_MAP.snare).toBe(38);
    expect(helper.DRUM_PAD_MAP.clap).toBe(39);
    expect(helper.DRUM_PAD_MAP.closedHat).toBe(42);
    expect(helper.DRUM_PAD_MAP.openHat).toBe(46);
  });

  it('setClipName writes the name to the clip when present', () => {
    const helper = loadHelper(vi.fn());
    const ok = helper.setClipName(0, 0, 'Verse');
    expect(ok).toBe(true);
    expect(created.get('live_set tracks 0 clip_slots 0 clip')?.props.name).toBe('Verse');
  });

  it('buildDrumKit writes the pad-map probe file with the supplied roles', () => {
    const postSpy = vi.fn();
    const outletSpy = vi.fn();
    const { api } = loadDispatch(postSpy, outletSpy);
    // Seed a DrumGroupDevice on track 0 so ensureDrumRackOnTrack finds it.
    const t = new FakeApi(null, 'live_set tracks 0');
    t.countMap.devices = 1;
    const dev = new FakeApi(null, 'live_set tracks 0 devices 0');
    dev.props.class_name = 'DrumGroupDevice';
    api.dispatch('buildDrumKit', 0, 2, 'kick', '/k.wav', 'snare', '/s.wav');
    // probe file write falls back to outlet in the test sandbox (no File
    // global), so look for the outlet sentinel.
    const hit = outletSpy.mock.calls.find((c) => c[1] === 'drum-kit-result');
    if (!hit) {
      throw new Error(
        'drum-kit-result outlet missing; post log: ' +
          postSpy.mock.calls.map((c) => c[0]).join(''),
      );
    }
    const json = String(hit[2]);
    const parsed = JSON.parse(json);
    expect(parsed.trackIndex).toBe(0);
    expect(parsed.deviceIndex).toBe(0);
    expect(parsed.pads).toHaveLength(2);
    expect(parsed.pads[0]).toMatchObject({ role: 'kick', padMidi: 36, samplePath: '/k.wav' });
    expect(parsed.pads[1]).toMatchObject({ role: 'snare', padMidi: 38, samplePath: '/s.wav' });
  });

  it('verifyTrack: clip notes are read back via get_notes_extended into clipSlots[].notes', () => {
    const outletSpy = vi.fn();
    const postSpy = vi.fn();
    const { api } = loadDispatch(postSpy, outletSpy);
    // Seed track + a clip with a length and a fake get_notes_extended payload.
    const t = new FakeApi(null, 'live_set tracks 0');
    t.id = 99;
    t.props.name = 'Bass';
    t.props.has_midi_input = 1;

    const slot0 = new FakeApi(null, 'live_set tracks 0 clip_slots 0');
    slot0.props.has_clip = 1;
    const clip0 = new FakeApi(null, 'live_set tracks 0 clip_slots 0 clip');
    clip0.props.name = 'bass-loop';
    clip0.props.length = 4;
    clip0.props.looping = 1;
    clip0.countMap['notes'] = 2;
    clip0.callReturns['get_notes_extended'] = JSON.stringify({
      notes: [
        { pitch: 33, start_time: 0.5, duration: 0.5, velocity: 95 },
        { pitch: 33, start_time: 1.5, duration: 0.5, velocity: 95 },
      ],
    });

    api.dispatch('verifyTrack', 0, 1);
    const hit = outletSpy.mock.calls.find((c) => c[1] === 'track-info-result');
    if (!hit) {
      throw new Error(
        'track-info-result outlet missing; post log: ' +
          postSpy.mock.calls.map((c) => c[0]).join(''),
      );
    }
    const parsed = JSON.parse(String(hit[2]));
    expect(parsed.clipSlots).toHaveLength(1);
    const slot = parsed.clipSlots[0];
    expect(slot.hasClip).toBe(true);
    expect(Array.isArray(slot.notes)).toBe(true);
    expect(slot.notes).toHaveLength(2);
    expect(slot.notes[0]).toEqual({ pitch: 33, start: 0.5, duration: 0.5, velocity: 95 });
    expect(slot.notesTruncated).toBeUndefined();
  });

  it('verifyTrack: clip notes are truncated at 256 with a notesTruncated flag', () => {
    const outletSpy = vi.fn();
    const postSpy = vi.fn();
    const { api } = loadDispatch(postSpy, outletSpy);
    const t = new FakeApi(null, 'live_set tracks 0');
    t.id = 99;
    t.props.has_midi_input = 1;
    const slot0 = new FakeApi(null, 'live_set tracks 0 clip_slots 0');
    slot0.props.has_clip = 1;
    const clip0 = new FakeApi(null, 'live_set tracks 0 clip_slots 0 clip');
    clip0.props.length = 64;
    const lots: Array<Record<string, number>> = [];
    for (let i = 0; i < 300; i++) {
      lots.push({ pitch: 60, start_time: i * 0.125, duration: 0.1, velocity: 80 });
    }
    clip0.callReturns['get_notes_extended'] = JSON.stringify({ notes: lots });
    api.dispatch('verifyTrack', 0, 1);
    const hit = outletSpy.mock.calls.find((c) => c[1] === 'track-info-result');
    if (!hit) throw new Error('track-info-result outlet missing');
    const parsed = JSON.parse(String(hit[2]));
    const slot = parsed.clipSlots[0];
    expect(slot.notes).toHaveLength(256);
    expect(slot.notesTruncated).toBe(true);
  });

  it('verifyTrack: empty clip slot reports notes:[] not undefined', () => {
    const outletSpy = vi.fn();
    const postSpy = vi.fn();
    const { api } = loadDispatch(postSpy, outletSpy);
    const t = new FakeApi(null, 'live_set tracks 0');
    t.id = 99;
    t.props.has_midi_input = 1;
    // No clip seeded — has_clip defaults to undefined (falsy).
    api.dispatch('verifyTrack', 0, 1);
    const hit = outletSpy.mock.calls.find((c) => c[1] === 'track-info-result');
    if (!hit) throw new Error('track-info-result outlet missing');
    const parsed = JSON.parse(String(hit[2]));
    expect(parsed.clipSlots[0].hasClip).toBe(false);
    // No `notes` field expected for an empty slot (notes only populated
    // when the clip exists).
    expect(parsed.clipSlots[0].notes).toBeUndefined();
  });
});

describe('dispatch verb registration (static source guard)', () => {
  // V8 routes inbound /aura/<verb> messages by exact selector match, so every
  // verb handled in the dispatch() switch MUST also be in the slash-handler
  // `verbs` array — otherwise it only fires via the unreliable anything()
  // fallback. loadPadDevice/setPadDeviceParam regressed exactly this way and
  // silently broke applySyntheticDrumKit. This guard makes it impossible to
  // add a switch case without registering its slash handler.
  it('every switch-case verb is registered in the verbs[] array', () => {
    const src = readFileSync(DISPATCH_PATH, 'utf8');
    const caseVerbs = new Set(
      [...src.matchAll(/case '([a-zA-Z0-9]+)':/g)].map((m) => m[1]),
    );
    const arrMatch = src.match(/var verbs = \[([\s\S]*?)\];/);
    if (!arrMatch) throw new Error('could not locate verbs[] array in aura-dispatch.js');
    const registered = new Set(
      [...arrMatch[1].matchAll(/'([a-zA-Z0-9]+)'/g)].map((m) => m[1]),
    );
    const missing = [...caseVerbs].filter((v) => !registered.has(v));
    expect(missing, `verbs handled by switch but not registered: ${missing.join(', ')}`).toEqual([]);
  });
});

describe('legacy note writing (V8 add_new_notes object no-op fix)', () => {
  beforeEach(() => created.clear());

  it('transposeClip writes notes via the legacy note API, never a raw add_new_notes object', () => {
    const helper = loadHelper(vi.fn()) as HelperApi & {
      transposeClip: (t: number, s: number, semis: number) => unknown;
    };
    const clip = new FakeApi(null, 'live_set tracks 0 clip_slots 0 clip');
    clip.id = 7;
    clip.props.length = 4;
    clip.callReturns['get_notes_extended'] = JSON.stringify({
      notes: [
        { pitch: 60, start_time: 0, duration: 1, velocity: 100, mute: 0 },
        { pitch: 64, start_time: 1, duration: 1, velocity: 90, mute: 0 },
      ],
    });
    helper.transposeClip(0, 0, 12);
    // The legacy writer emits one 'note' call per note with the transposed pitch.
    const noteCalls = clip.calls.filter((c) => c.method === 'note');
    expect(noteCalls).toHaveLength(2);
    expect(noteCalls[0].args[0]).toBe(72); // 60 + 12
    expect(noteCalls[1].args[0]).toBe(76); // 64 + 12
    // And it must NOT pass a raw object to add_new_notes (the V8 no-op path).
    const objAddNew = clip.calls.filter(
      (c) => c.method === 'add_new_notes' && typeof c.args[0] === 'object',
    );
    expect(objAddNew).toHaveLength(0);
  });
});
