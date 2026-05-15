import { describe, it, expect } from 'vitest';
import { FX_REGISTRY, defaultParams, validateFxParams } from '@/engine/fx/registry';

describe('FX registry', () => {
  it('has all 11 FX types', () => {
    const types = Object.keys(FX_REGISTRY);
    ['eq', 'comp', 'saturate', 'reverb', 'delay', 'filter', 'distort', 'chorus', 'pitch', 'transient', 'spread'].forEach((t) => {
      expect(types).toContain(t);
    });
  });
  it('provides defaults for filter', () => {
    const d = defaultParams('filter');
    expect(d.cutoff).toBeGreaterThan(0);
    expect(d.resonance).toBeGreaterThanOrEqual(0);
  });
  it('rejects out-of-range filter cutoff', () => {
    expect(() => validateFxParams('filter', { cutoff: -10, resonance: 0.4 })).toThrow();
  });
});
