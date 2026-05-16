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
  call(method: string, ...args: unknown[]) {
    this.calls.push({ method, args });
    if (method === 'create_midi_track')
      this.countMap['tracks'] = (this.countMap['tracks'] ?? 0) + 1;
    if (method === 'create_audio_track')
      this.countMap['tracks'] = (this.countMap['tracks'] ?? 0) + 1;
    if (method === 'insert_device')
      this.countMap['devices'] = (this.countMap['devices'] ?? 0) + 1;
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

  it('unknown tool name posts an error', () => {
    const postSpy = vi.fn();
    const { api } = loadDispatch(postSpy, vi.fn());
    api.dispatch('definitelyNotATool');
    const joined = postSpy.mock.calls.map((c) => c[0]).join('');
    expect(joined).toMatch(/unknown tool/);
  });
});
