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
    applyToolCall({ name: 'addTrack', input: { id: 't1', name: 'Drums', kind: 'drum', color: '#ff5e7a', kitId: '909' } });
    applyToolCall({ name: 'addClip', input: { trackId: 't1', id: 'c1', start: 0, length: 4, pattern: 'bd ~ sd ~' } });
    expect(useIRStore.getState().project.tracks[0].clips).toHaveLength(1);
  });

  it('applyToolCall: rejects unknown tool', () => {
    expect(() => applyToolCall({ name: 'unknown', input: {} })).toThrow();
  });

  it('addFx places an FX with validated params', () => {
    applyToolCall({ name: 'addTrack', input: { id: 't1', name: 'Synth', kind: 'synth', color: '#fff', kitId: '909' } });
    applyToolCall({ name: 'addFx', input: { trackId: 't1', id: 'f1', type: 'reverb', params: { wet: 0.3 } } });
    const t = useIRStore.getState().project.tracks[0];
    expect(t.fx).toHaveLength(1);
    expect(t.fx[0].type).toBe('reverb');
    expect(t.fx[0].enabled).toBe(true);
  });

  it('setFxParam updates value', () => {
    applyToolCall({ name: 'addTrack', input: { id: 't1', name: 'Synth', kind: 'synth', color: '#fff', kitId: '909' } });
    applyToolCall({ name: 'addFx', input: { trackId: 't1', id: 'f1', type: 'reverb', params: { wet: 0.3 } } });
    applyToolCall({ name: 'setFxParam', input: { trackId: 't1', fxId: 'f1', param: 'wet', value: 0.7 } });
    expect(useIRStore.getState().project.tracks[0].fx[0].params.wet).toBeCloseTo(0.7);
  });

  it('removeFx removes', () => {
    applyToolCall({ name: 'addTrack', input: { id: 't1', name: 'Synth', kind: 'synth', color: '#fff', kitId: '909' } });
    applyToolCall({ name: 'addFx', input: { trackId: 't1', id: 'f1', type: 'reverb', params: { wet: 0.3 } } });
    applyToolCall({ name: 'removeFx', input: { trackId: 't1', fxId: 'f1' } });
    expect(useIRStore.getState().project.tracks[0].fx).toHaveLength(0);
  });

  it('setSynthPatch merges patch', () => {
    applyToolCall({ name: 'addTrack', input: { id: 't1', name: 'S', kind: 'synth', color: '#fff', kitId: '909' } });
    applyToolCall({ name: 'setSynthPatch', input: { trackId: 't1', patch: { cutoff: 800, detune: 20 } } });
    const t = useIRStore.getState().project.tracks[0];
    expect(t.instrument).toMatchObject({ engine: 'subtractive', patch: { cutoff: 800, detune: 20 } });
  });
});
