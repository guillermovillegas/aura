import { describe, expect, it } from 'vitest';
import { generateVariations } from './variations';

describe('generateVariations', () => {
  it('caps count at 3 even when caller requests more', () => {
    const v = generateVariations('fourOnFloor', { bars: 2 }, 10);
    expect(v).toHaveLength(3);
  });

  it('returns at least 1 variant when given 0 or negative count', () => {
    const v = generateVariations('fourOnFloor', { bars: 2 }, 0);
    expect(v).toHaveLength(1);
  });

  it('produces 3 distinct drum variants for fourOnFloor', () => {
    const v = generateVariations('fourOnFloor', { bars: 4 }, 3);
    expect(v).toHaveLength(3);
    // Variants 1 and 2 should differ from base in length OR pitch sets.
    expect(v[0]).not.toEqual(v[1]);
    expect(v[0]).not.toEqual(v[2]);
  });

  it('produces 3 distinct bass variants for offBeat8ths', () => {
    const v = generateVariations('offBeat8ths', { bars: 4, rootMidi: 33 }, 3);
    expect(v).toHaveLength(3);
    expect(v[0]).not.toEqual(v[1]);
    expect(v[0]).not.toEqual(v[2]);
  });

  it('variant 0 is always the base pattern', () => {
    const v = generateVariations('fourOnFloor', { bars: 2 }, 3);
    // Base fourOnFloor is 4 kicks per bar.
    expect(v[0]).toHaveLength(2 * 4);
    expect(v[0].every((n) => n.pitch === 36)).toBe(true);
  });

  it('is deterministic — same inputs produce same notes', () => {
    const a = generateVariations('offBeat8ths', { bars: 2, rootMidi: 33 }, 3);
    const b = generateVariations('offBeat8ths', { bars: 2, rootMidi: 33 }, 3);
    expect(a).toEqual(b);
  });
});
