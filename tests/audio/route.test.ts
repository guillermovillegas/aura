import { describe, it, expect } from 'vitest';
import { decideRouting } from '@/audio/route';

describe('decideRouting', () => {
  it('beatbox → drum track', () => {
    const r = decideRouting('beatbox', [], 0);
    expect(r.targetKind).toBe('drum');
    expect(r.createNew).toBe(true);
  });
  it('low-range hum → bass', () => {
    const r = decideRouting('hum', [], 38);
    expect(r.targetKind).toBe('synth');
    expect(r.suggestedName).toBe('Bass');
  });
  it('mid-range hum → synth lead', () => {
    const r = decideRouting('hum', [], 64);
    expect(r.targetKind).toBe('synth');
    expect(r.suggestedName).toBe('Synth A');
  });
});
