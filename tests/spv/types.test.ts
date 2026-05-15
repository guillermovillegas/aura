import { describe, it, expect } from 'vitest';
import { findEntries } from '@/spv/data';

describe('SPV', () => {
  it('has at least 20 entries', () => {
    expect(findEntries('').length).toBeGreaterThanOrEqual(20);
  });
  it('finds "warm" in bass context', () => {
    const matches = findEntries('warm bass');
    const e = matches.find((m) => m.word === 'warm' && m.context.includes('bass'));
    expect(e).toBeDefined();
    expect(e!.actions.length).toBeGreaterThan(0);
  });
  it('finds "punchy" in drums context', () => {
    const matches = findEntries('punchy drums');
    const e = matches.find((m) => m.word === 'punchy' && m.context.includes('drums'));
    expect(e).toBeDefined();
  });
});
