// Action stack for Aura's chat pills. Each entry carries a `reverse`
// callback that is invoked when the user clicks an action pill to undo.
//
// Undo strategy: reverse closures emit /aura/tapUndo, which pops ONE entry
// from Ableton's GLOBAL undo stack via the LOM. Clicking pill #N (Nth-
// from-latest) walks the stack from the top down to the target, calling
// reverse() on each entry — yielding N tap_undo calls in LIFO order.
//
// Caveat (v1): Live's undo stack is global, not per-Aura. If the user
// manually changes something in Live between two Aura-emitted actions,
// clicking the older action's pill will undo the user's manual change
// first. True "undo this specific Aura action" requires LOM-side
// bookkeeping (Sprint 3+).
type Snapshot = {
  id: string;
  label: string;
  reverse: () => Promise<void>;
};

const stack: Snapshot[] = [];

export const actionStack = {
  push(label: string, reverse: () => Promise<void>, id?: string): void {
    stack.push({
      id: id ?? `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      reverse,
    });
    if (stack.length > 50) stack.shift();
  },
  history(): Snapshot[] {
    return stack.slice();
  },
  clear(): void {
    stack.length = 0;
  },
  async undo(): Promise<void> {
    const top = stack.pop();
    if (!top) return;
    await top.reverse();
  },
  async undoTo(id: string): Promise<void> {
    const idx = stack.findIndex((s) => s.id === id);
    if (idx < 0) return;
    const removed = stack.splice(idx);
    // Reverse in LIFO order — undo the most recent action first.
    for (let i = removed.length - 1; i >= 0; i--) {
      await removed[i].reverse();
    }
  },
};
