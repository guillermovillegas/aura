import { describe, it, expect } from 'vitest';
import { FX_REGISTRY, defaultParams, validateFxParams } from '@/engine/fx/registry';

describe('FX registry', () => {
  it('has all 11 FX types', () => {
    const types = Object.keys(FX_REGISTRY);
    [
      'eq',
      'comp',
      'saturate',
      'reverb',
      'delay',
      'filter',
      'distort',
      'chorus',
      'pitch',
      'transient',
      'spread',
    ].forEach((t) => {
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

  it('registers v1.1 FX additions: bitcrush, flanger, phaser, gate', () => {
    const types = Object.keys(FX_REGISTRY);
    ['bitcrush', 'flanger', 'phaser', 'gate'].forEach((t) => {
      expect(types).toContain(t);
    });
  });

  it('bitcrush defaults are sane and out-of-range bits rejected', () => {
    const d = defaultParams('bitcrush');
    expect(d.bits).toBe(8);
    expect(d.sampleRate).toBe(22050);
    expect(d.mix).toBeCloseTo(0.5);
    expect(() => validateFxParams('bitcrush', { bits: 0, sampleRate: 22050, mix: 0.5 })).toThrow();
    expect(() => validateFxParams('bitcrush', { bits: 32, sampleRate: 22050, mix: 0.5 })).toThrow();
  });

  it('flanger defaults and out-of-range rate rejected', () => {
    const d = defaultParams('flanger');
    expect(d.rate).toBeCloseTo(0.5);
    expect(d.depth).toBeCloseTo(0.4);
    expect(d.feedback).toBeCloseTo(0.4);
    expect(() =>
      validateFxParams('flanger', { rate: -1, depth: 0.4, feedback: 0.4, mix: 0.5 }),
    ).toThrow();
  });

  it('phaser defaults and out-of-range stages rejected', () => {
    const d = defaultParams('phaser');
    expect(d.stages).toBe(4);
    expect(() =>
      validateFxParams('phaser', { rate: 0.5, depth: 0.5, stages: 1, mix: 0.5 }),
    ).toThrow();
    expect(() =>
      validateFxParams('phaser', { rate: 0.5, depth: 0.5, stages: 100, mix: 0.5 }),
    ).toThrow();
  });

  it('gate defaults and out-of-range threshold rejected', () => {
    const d = defaultParams('gate');
    expect(d.threshold).toBe(-40);
    expect(d.hold).toBeCloseTo(0.01);
    expect(() =>
      validateFxParams('gate', { threshold: 10, attack: 0.001, release: 0.1, hold: 0.01 }),
    ).toThrow();
    expect(() =>
      validateFxParams('gate', { threshold: -100, attack: 0.001, release: 0.1, hold: 0.01 }),
    ).toThrow();
  });

  it('reverb supports preDelay with default 0', () => {
    const d = defaultParams('reverb');
    expect(d.preDelay).toBe(0);
    expect(() =>
      validateFxParams('reverb', { wet: 0.25, size: 0.6, damp: 0.4, preDelay: 0.5 }),
    ).toThrow();
  });

  it('delay supports pingPong boolean (default false)', () => {
    const d = defaultParams('delay');
    expect(d.pingPong).toBe(false);
    // Boolean accepted
    const v = validateFxParams('delay', { wet: 0.25, time: 0.375, feedback: 0.3, pingPong: true });
    expect(v.pingPong).toBe(true);
  });

  it('comp supports knee and makeup with sane defaults', () => {
    const d = defaultParams('comp');
    expect(d.knee).toBe(6);
    expect(d.makeup).toBe(0);
    expect(() =>
      validateFxParams('comp', {
        threshold: -18,
        ratio: 4,
        attack: 0.003,
        release: 0.25,
        knee: -1,
        makeup: 0,
      }),
    ).toThrow();
  });
});
