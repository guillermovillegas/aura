import { describe, it, expect, beforeEach, vi } from 'vitest';
import { actionStack } from '@/agent/action-stack';

describe('action stack', () => {
  beforeEach(() => {
    actionStack.clear();
  });

  it('push adds an entry to history', () => {
    actionStack.push('first', async () => {});
    expect(actionStack.history()).toHaveLength(1);
    expect(actionStack.history()[0].label).toBe('first');
  });

  it('undo pops the top entry and invokes its reverse', async () => {
    const reverse = vi.fn().mockResolvedValue(undefined);
    actionStack.push('only', reverse);
    await actionStack.undo();
    expect(reverse).toHaveBeenCalledTimes(1);
    expect(actionStack.history()).toHaveLength(0);
  });

  it('undo on empty stack is a no-op', async () => {
    await expect(actionStack.undo()).resolves.toBeUndefined();
  });

  it('undoTo reverses entries from the named id forward in LIFO order', async () => {
    const calls: string[] = [];
    actionStack.push('a', async () => {
      calls.push('a');
    });
    actionStack.push(
      'b',
      async () => {
        calls.push('b');
      },
      'mark-b',
    );
    actionStack.push('c', async () => {
      calls.push('c');
    });
    await actionStack.undoTo('mark-b');
    expect(calls).toEqual(['c', 'b']);
    expect(actionStack.history()).toHaveLength(1);
    expect(actionStack.history()[0].label).toBe('a');
  });

  it('undoTo with an unknown id is a no-op', async () => {
    actionStack.push('a', async () => {});
    await actionStack.undoTo('nope');
    expect(actionStack.history()).toHaveLength(1);
  });

  it('caps history at 50 entries', () => {
    for (let i = 0; i < 60; i++) actionStack.push(`s${i}`, async () => {});
    expect(actionStack.history()).toHaveLength(50);
  });
});
