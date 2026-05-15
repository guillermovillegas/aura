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
});
