import { describe, it, expect } from 'vitest';
import { tempoFit } from '@/agent/tempo-math';

describe('tempoFit — direct relationships', () => {
  it('exact match: 128 vs 128 -> score 1, direct, 0% off', () => {
    const r = tempoFit(128, 128);
    expect(r.relationship).toBe('direct');
    expect(r.score).toBeCloseTo(1.0, 6);
    expect(r.offsetPct).toBeCloseTo(0, 6);
  });

  it('inside ±6% band: 126 vs 128 -> ~0.974, direct', () => {
    const r = tempoFit(126, 128);
    expect(r.relationship).toBe('direct');
    expect(r.offsetPct).toBeCloseTo(-1.5625, 4);
    expect(r.score).toBeCloseTo(1.0 - (1.5625 / 6) * 0.1, 6);
  });

  it('inside ±6% band: 130 vs 128 -> direct, positive offset', () => {
    const r = tempoFit(130, 128);
    expect(r.relationship).toBe('direct');
    expect(r.offsetPct).toBeGreaterThan(0);
    expect(r.score).toBeGreaterThan(0.9);
  });

  it('mid-range taper 6–15%: 134 vs 128 -> direct, score in (0, 0.9]', () => {
    const r = tempoFit(134, 128);
    expect(r.relationship).toBe('direct');
    expect(r.offsetPct).toBeCloseTo(4.6875, 4);
    expect(r.score).toBeGreaterThan(0.9); // 4.69% < 6% so still in upper band
  });

  it('upper band edge: 136 vs 128 (~6.25%) -> direct, near 0.9', () => {
    const r = tempoFit(136, 128);
    expect(r.relationship).toBe('direct');
    expect(r.score).toBeLessThanOrEqual(0.9);
    expect(r.score).toBeGreaterThan(0.85);
  });

  it('past 15%: 150 vs 128 (~17%) -> direct fails, but check overall off', () => {
    const r = tempoFit(150, 128);
    // 150 direct: +17%, score 0. half-time 75: -41%. double 300: +134%. All off.
    expect(r.score).toBe(0);
    expect(r.relationship).toBe('off');
  });
});

describe('tempoFit — half-time / double-time', () => {
  it('half-time exact: 174 vs 87 -> score 1, half-time', () => {
    const r = tempoFit(174, 87);
    expect(r.relationship).toBe('half-time');
    expect(r.score).toBeCloseTo(1.0, 6);
    expect(r.offsetPct).toBeCloseTo(0, 6);
  });

  it('half-time near match: 170 vs 86 -> ~0.98, half-time', () => {
    const r = tempoFit(170, 86);
    expect(r.relationship).toBe('half-time');
    // 170/2 = 85, target 86, offset = -1.1628%
    expect(r.offsetPct).toBeCloseTo(-1.1628, 3);
    expect(r.score).toBeGreaterThan(0.97);
    expect(r.score).toBeLessThan(1.0);
  });

  it('double-time exact: 87 vs 174 -> score 1, double-time', () => {
    const r = tempoFit(87, 174);
    expect(r.relationship).toBe('double-time');
    expect(r.score).toBeCloseTo(1.0, 6);
    expect(r.offsetPct).toBeCloseTo(0, 6);
  });

  it('double-time near: 85 vs 174 -> double-time score < 1', () => {
    const r = tempoFit(85, 174);
    expect(r.relationship).toBe('double-time');
    // 85*2 = 170, target 174, offset = -2.299%
    expect(r.score).toBeGreaterThan(0.95);
  });
});

describe('tempoFit — out-of-range', () => {
  it('120 vs 90 -> off, score 0', () => {
    const r = tempoFit(120, 90);
    expect(r.score).toBe(0);
    expect(r.relationship).toBe('off');
  });

  it('60 vs 200 -> off (no half/double rescue inside window)', () => {
    const r = tempoFit(60, 200);
    expect(r.score).toBe(0);
    expect(r.relationship).toBe('off');
  });
});

describe('tempoFit — picks best of three relationships', () => {
  it('candidate close to target wins over half/double', () => {
    const r = tempoFit(128, 128);
    expect(r.relationship).toBe('direct');
  });

  it('candidate is 2x target -> picks half-time over (impossible) direct', () => {
    const r = tempoFit(256, 128);
    expect(r.relationship).toBe('half-time');
    expect(r.score).toBeCloseTo(1.0, 6);
  });

  it('candidate is 0.5x target -> picks double-time', () => {
    const r = tempoFit(64, 128);
    expect(r.relationship).toBe('double-time');
    expect(r.score).toBeCloseTo(1.0, 6);
  });
});

describe('tempoFit — defensive: zero / negative / NaN', () => {
  it('target = 0 -> off, score 0', () => {
    expect(tempoFit(128, 0)).toEqual({ score: 0, relationship: 'off', offsetPct: 0 });
  });
  it('target negative -> off, score 0', () => {
    expect(tempoFit(128, -10)).toEqual({ score: 0, relationship: 'off', offsetPct: 0 });
  });
  it('candidate = 0 -> off, score 0', () => {
    expect(tempoFit(0, 128)).toEqual({ score: 0, relationship: 'off', offsetPct: 0 });
  });
  it('candidate negative -> off, score 0', () => {
    expect(tempoFit(-128, 128)).toEqual({ score: 0, relationship: 'off', offsetPct: 0 });
  });
  it('NaN target -> off', () => {
    expect(tempoFit(128, Number.NaN)).toEqual({ score: 0, relationship: 'off', offsetPct: 0 });
  });
  it('Infinity candidate -> off', () => {
    expect(tempoFit(Number.POSITIVE_INFINITY, 128)).toEqual({
      score: 0,
      relationship: 'off',
      offsetPct: 0,
    });
  });
});
