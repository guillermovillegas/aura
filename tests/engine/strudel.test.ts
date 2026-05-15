import { describe, it, expect } from 'vitest';
import { createEngine } from '@/engine/strudel';

describe('Strudel engine wrapper', () => {
  it('exposes start, stop, evaluate, isPlaying', () => {
    const engine = createEngine();
    expect(typeof engine.start).toBe('function');
    expect(typeof engine.stop).toBe('function');
    expect(typeof engine.evaluate).toBe('function');
    expect(typeof engine.isPlaying).toBe('function');
  });

  it('isPlaying returns false before start', () => {
    const engine = createEngine();
    expect(engine.isPlaying()).toBe(false);
  });

  it('evaluate stores the latest code', () => {
    const engine = createEngine();
    engine.evaluate('setcpm(120/4)\n$: s("bd ~ sd ~")');
    expect(engine.lastCode()).toContain('bd ~ sd ~');
  });
});
