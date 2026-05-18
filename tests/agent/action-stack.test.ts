import { describe, it, expect, beforeEach, vi } from 'vitest';
import { actionStack } from '@/agent/action-stack';

// Mock the OSC transport so the LOM-level undo flow can be exercised
// without a running Tauri/Max bridge.
vi.mock('@/ableton/osc', () => ({
  send: vi.fn().mockResolvedValue(undefined),
  arg: { f: (v: number) => v, i: (v: number) => v, s: (v: string) => v, b: (v: boolean) => v },
}));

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

  it('undoLastLiveAction reverse closure emits /aura/tapUndo over OSC', async () => {
    const { send } = await import('@/ableton/osc');
    const { undoLastLiveAction } = await import('@/ableton/tools');
    (send as ReturnType<typeof vi.fn>).mockClear();

    actionStack.push('tool:setTempo', async () => {
      await undoLastLiveAction();
    });
    await actionStack.undo();

    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith('/aura/tapUndo');
  });

  it('undoTo walks the stack and emits one tap_undo per entry between top and target', async () => {
    const { send } = await import('@/ableton/osc');
    const { undoLastLiveAction } = await import('@/ableton/tools');
    (send as ReturnType<typeof vi.fn>).mockClear();

    // Push 5 entries, each wired to the real LOM undo helper.
    for (let i = 0; i < 5; i++) {
      actionStack.push(
        `tool:t${i}`,
        async () => {
          await undoLastLiveAction();
        },
        `entry-${i}`,
      );
    }

    // Clicking pill at entry-2 (third-from-latest visually: entries 2, 3, 4
    // are removed) should fire tap_undo THREE times.
    await actionStack.undoTo('entry-2');

    expect(send).toHaveBeenCalledTimes(3);
    expect((send as ReturnType<typeof vi.fn>).mock.calls).toEqual([
      ['/aura/tapUndo'],
      ['/aura/tapUndo'],
      ['/aura/tapUndo'],
    ]);
    expect(actionStack.history()).toHaveLength(2);
  });
});
