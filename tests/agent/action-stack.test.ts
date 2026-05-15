import { describe, it, expect, beforeEach } from 'vitest';
import { actionStack } from '@/agent/action-stack';
import { useIRStore, createEmptyProject } from '@/ir/store';
import { applyToolCall } from '@/ir/tools';

describe('action stack', () => {
  beforeEach(() => {
    useIRStore.setState({ project: createEmptyProject() });
    actionStack.clear();
  });

  it('pushes a snapshot on apply, restores on undo', () => {
    applyToolCall({ name: 'setTempo', input: { bpm: 120 } });
    actionStack.snapshot('init');
    applyToolCall({ name: 'setTempo', input: { bpm: 90 } });
    actionStack.snapshot('change');
    expect(useIRStore.getState().project.meta.tempo).toBe(90);
    actionStack.undo();
    expect(useIRStore.getState().project.meta.tempo).toBe(120);
  });

  it('undo of specific action by id', () => {
    actionStack.snapshot('a');
    actionStack.snapshot('b', 'action-b');
    actionStack.snapshot('c');
    actionStack.undoTo('action-b');
    expect(actionStack.history().length).toBeLessThan(3);
  });

  it('undoTo reverts state to before that action', () => {
    actionStack.snapshot('base');
    applyToolCall({ name: 'setTempo', input: { bpm: 100 } });
    actionStack.snapshot('t100', 'set-tempo-100');
    applyToolCall({ name: 'setTempo', input: { bpm: 140 } });
    actionStack.snapshot('t140', 'set-tempo-140');
    expect(useIRStore.getState().project.meta.tempo).toBe(140);
    actionStack.undoTo('set-tempo-100');
    // Reverts to the snapshot taken before 'set-tempo-100' (still 120 default).
    expect(useIRStore.getState().project.meta.tempo).toBe(120);
  });

  it('caps history at 50 entries', () => {
    for (let i = 0; i < 60; i++) actionStack.snapshot(`s${i}`);
    expect(actionStack.history().length).toBe(50);
  });
});
