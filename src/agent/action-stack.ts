import type { ProjectIR } from '@/ir/schema';
import { useIRStore } from '@/ir/store';

type Snapshot = { id: string; label: string; project: ProjectIR };

const stack: Snapshot[] = [];

export const actionStack = {
  snapshot(label: string, id?: string): void {
    stack.push({
      id: id ?? `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      project: structuredClone(useIRStore.getState().project),
    });
    if (stack.length > 50) stack.shift();
  },
  history(): Snapshot[] {
    return stack.slice();
  },
  clear(): void {
    stack.length = 0;
  },
  undo(): void {
    if (stack.length < 2) return;
    stack.pop(); // pop current
    const prev = stack[stack.length - 1];
    useIRStore.setState({ project: structuredClone(prev.project) });
  },
  undoTo(id: string): void {
    const idx = stack.findIndex((s) => s.id === id);
    if (idx < 0) return;
    const target = stack[Math.max(0, idx - 1)];
    stack.splice(idx);
    useIRStore.setState({ project: structuredClone(target.project) });
  },
};
