import { describe, it, expect, beforeEach } from 'vitest';
import { TOOLS, applyToolCall } from '@/ir/tools';
import { useIRStore, createEmptyProject } from '@/ir/store';

describe('LLM tool surface', () => {
  beforeEach(() => useIRStore.setState({ project: createEmptyProject() }));

  it('exposes setTempo, addTrack, addClip', () => {
    const names = TOOLS.map((t) => t.name);
    expect(names).toContain('setTempo');
    expect(names).toContain('addTrack');
    expect(names).toContain('addClip');
  });

  it('exposes v1 tools', () => {
    const names = TOOLS.map((t) => t.name);
    for (const n of [
      'applySpv',
      'setMixer',
      'setSend',
      'editClipPattern',
      'quantizeClip',
      'keySnapClip',
      'setKey',
      'removeTrack',
    ]) {
      expect(names).toContain(n);
    }
  });

  it('applyToolCall: setTempo updates store', () => {
    applyToolCall({ name: 'setTempo', input: { bpm: 90 } });
    expect(useIRStore.getState().project.meta.tempo).toBe(90);
  });

  it('applyToolCall: addTrack appends', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Drums', kind: 'drum', color: '#ff5e7a', kitId: '909' },
    });
    expect(useIRStore.getState().project.tracks).toHaveLength(1);
    expect(useIRStore.getState().project.tracks[0].name).toBe('Drums');
  });

  it('applyToolCall: addClip targets a track', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Drums', kind: 'drum', color: '#ff5e7a', kitId: '909' },
    });
    applyToolCall({
      name: 'addClip',
      input: { trackId: 't1', id: 'c1', start: 0, length: 4, pattern: 'bd ~ sd ~' },
    });
    expect(useIRStore.getState().project.tracks[0].clips).toHaveLength(1);
  });

  it('applyToolCall: rejects unknown tool', () => {
    expect(() => applyToolCall({ name: 'unknown', input: {} })).toThrow();
  });

  it('addFx places an FX with validated params', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Synth', kind: 'synth', color: '#fff', kitId: '909' },
    });
    applyToolCall({
      name: 'addFx',
      input: { trackId: 't1', id: 'f1', type: 'reverb', params: { wet: 0.3 } },
    });
    const t = useIRStore.getState().project.tracks[0];
    expect(t.fx).toHaveLength(1);
    expect(t.fx[0].type).toBe('reverb');
    expect(t.fx[0].enabled).toBe(true);
  });

  it('setFxParam updates value', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Synth', kind: 'synth', color: '#fff', kitId: '909' },
    });
    applyToolCall({
      name: 'addFx',
      input: { trackId: 't1', id: 'f1', type: 'reverb', params: { wet: 0.3 } },
    });
    applyToolCall({
      name: 'setFxParam',
      input: { trackId: 't1', fxId: 'f1', param: 'wet', value: 0.7 },
    });
    expect(useIRStore.getState().project.tracks[0].fx[0].params.wet).toBeCloseTo(0.7);
  });

  it('removeFx removes', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Synth', kind: 'synth', color: '#fff', kitId: '909' },
    });
    applyToolCall({
      name: 'addFx',
      input: { trackId: 't1', id: 'f1', type: 'reverb', params: { wet: 0.3 } },
    });
    applyToolCall({ name: 'removeFx', input: { trackId: 't1', fxId: 'f1' } });
    expect(useIRStore.getState().project.tracks[0].fx).toHaveLength(0);
  });

  it('setSynthPatch merges patch', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'S', kind: 'synth', color: '#fff', kitId: '909' },
    });
    applyToolCall({
      name: 'setSynthPatch',
      input: { trackId: 't1', patch: { cutoff: 800, detune: 20 } },
    });
    const t = useIRStore.getState().project.tracks[0];
    expect(t.instrument).toMatchObject({
      engine: 'subtractive',
      patch: { cutoff: 800, detune: 20 },
    });
  });

  it('applySpv "warm" on a bass track adds saturate+eq', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Bass', kind: 'synth', color: '#4a6bff', kitId: '909' },
    });
    applyToolCall({ name: 'applySpv', input: { trackId: 't1', word: 'warm', context: 'bass' } });
    const fx = useIRStore.getState().project.tracks[0].fx;
    expect(fx.some((f) => f.type === 'saturate')).toBe(true);
    expect(fx.some((f) => f.type === 'eq')).toBe(true);
  });

  it('applySpv "shimmery" on synth context mutates the patch', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Synth', kind: 'synth', color: '#ffa84a', kitId: '909' },
    });
    applyToolCall({
      name: 'applySpv',
      input: { trackId: 't1', word: 'shimmery', context: 'synth' },
    });
    const t = useIRStore.getState().project.tracks[0];
    expect(t.instrument).toMatchObject({ engine: 'subtractive' });
    expect(
      (t.instrument as { engine: 'subtractive'; patch: Record<string, number> }).patch.detune,
    ).toBeCloseTo(18);
  });

  it('setMixer updates volume and pan', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'X', kind: 'synth', color: '#4a6bff' },
    });
    applyToolCall({ name: 'setMixer', input: { trackId: 't1', volume: -3, pan: 0.5 } });
    const m = useIRStore.getState().project.tracks[0].mixer;
    expect(m.volume).toBe(-3);
    expect(m.pan).toBe(0.5);
  });

  it('setSend adds and updates a send', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'X', kind: 'synth', color: '#4a6bff' },
    });
    applyToolCall({ name: 'setSend', input: { trackId: 't1', returnId: 'r-reverb', amount: 0.3 } });
    expect(useIRStore.getState().project.tracks[0].mixer.sends).toEqual([
      { id: 'r-reverb', amount: 0.3 },
    ]);
    applyToolCall({ name: 'setSend', input: { trackId: 't1', returnId: 'r-reverb', amount: 0.5 } });
    expect(useIRStore.getState().project.tracks[0].mixer.sends).toEqual([
      { id: 'r-reverb', amount: 0.5 },
    ]);
  });

  it('removeTrack deletes a track', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'X', kind: 'synth', color: '#4a6bff' },
    });
    applyToolCall({ name: 'removeTrack', input: { trackId: 't1' } });
    expect(useIRStore.getState().project.tracks).toHaveLength(0);
  });

  it('editClipPattern updates a clip pattern', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'D', kind: 'drum', color: '#fff' },
    });
    applyToolCall({
      name: 'addClip',
      input: { trackId: 't1', id: 'c1', start: 0, length: 4, pattern: 'bd' },
    });
    applyToolCall({ name: 'editClipPattern', input: { clipId: 'c1', pattern: 'bd sd' } });
    expect(useIRStore.getState().project.tracks[0].clips[0].pattern).toBe('bd sd');
  });

  it('quantizeClip and keySnapClip set meta', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'D', kind: 'drum', color: '#fff' },
    });
    applyToolCall({ name: 'addClip', input: { trackId: 't1', id: 'c1', start: 0, length: 4 } });
    applyToolCall({ name: 'quantizeClip', input: { clipId: 'c1', strength: 0.75 } });
    applyToolCall({ name: 'keySnapClip', input: { clipId: 'c1', strength: 0.5 } });
    const c = useIRStore.getState().project.tracks[0].clips[0];
    expect(c.meta.quantize).toBe(0.75);
    expect(c.meta.keySnap).toBe(0.5);
  });

  it('setKey updates the session key', () => {
    applyToolCall({ name: 'setKey', input: { root: 'D', mode: 'major' } });
    expect(useIRStore.getState().project.meta.key).toEqual({ root: 'D', mode: 'major' });
  });

  it('addFx accepts a gate FX with validated params', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Vox', kind: 'audio', color: '#fff' },
    });
    applyToolCall({
      name: 'addFx',
      input: {
        trackId: 't1',
        id: 'g1',
        type: 'gate',
        params: { threshold: -30, attack: 0.001, release: 0.1, hold: 0.02 },
      },
    });
    const t = useIRStore.getState().project.tracks[0];
    expect(t.fx).toHaveLength(1);
    expect(t.fx[0].type).toBe('gate');
    expect(t.fx[0].params.threshold).toBe(-30);
  });

  it('addFx with delay accepts pingPong boolean', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'S', kind: 'synth', color: '#fff' },
    });
    applyToolCall({
      name: 'addFx',
      input: {
        trackId: 't1',
        id: 'd1',
        type: 'delay',
        params: { wet: 0.3, time: 0.25, feedback: 0.4, pingPong: true },
      },
    });
    const t = useIRStore.getState().project.tracks[0];
    expect(t.fx[0].params.pingPong).toBe(true);
  });

  it('addFx tool schema lists new FX types', () => {
    const tool = TOOLS.find((t) => t.name === 'addFx')!;
    const enumVals =
      (tool.input_schema.properties as Record<string, { enum?: string[] }>).type.enum ?? [];
    for (const t of ['bitcrush', 'flanger', 'phaser', 'gate']) {
      expect(enumVals).toContain(t);
    }
  });
});
