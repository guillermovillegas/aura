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
