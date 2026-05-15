import { describe, it, expect, vi } from 'vitest';
import { arg } from '@/ableton/osc';

vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn().mockResolvedValue({ bytes_sent: 12 }),
}));

describe('osc bridge', () => {
  it('builds typed args correctly', () => {
    expect(arg.i(42)).toEqual({ kind: 'Int', value: 42 });
    expect(arg.f(0.5)).toEqual({ kind: 'Float', value: 0.5 });
    expect(arg.s('hi')).toEqual({ kind: 'Str', value: 'hi' });
    expect(arg.b(true)).toEqual({ kind: 'Bool', value: true });
  });

  it('coerces non-integer Int values to integers', () => {
    expect(arg.i(3.9)).toEqual({ kind: 'Int', value: 3 });
  });
});
