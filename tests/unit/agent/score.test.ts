import { describe, it, expect } from 'vitest';
import {
  scoreSampleFit,
  rankCandidates,
  parseSpliceKey,
  type Candidate,
} from '@/agent/score';
import type { SessionContext, ReferenceItem } from '@/agent/context';

function ctx(overrides: Partial<SessionContext> = {}): SessionContext {
  return {
    bpm: 128,
    key: { root: 'C', mode: 'minor' },
    genre: 'tech-house',
    section: 'drop',
    tuning: '12-TET',
    references: [],
    breakFlags: { genre: false, key: false, tempo: false },
    projectKey: null,
    derivedAt: Date.now(),
    ...overrides,
  };
}

function cand(overrides: Partial<Candidate> = {}): Candidate {
  return {
    id: 'c1',
    bpm: 128,
    key: { root: 'C', mode: 'minor' },
    tags: ['tech-house'],
    embedding: null,
    source: 'local',
    ...overrides,
  };
}

function makeEmbedding(seed: number, dim = 8): number[] {
  const out: number[] = [];
  for (let i = 0; i < dim; i += 1) {
    out.push(Math.sin(seed + i));
  }
  return out;
}

describe('scoreSampleFit — happy paths', () => {
  it('all dimensions present + perfect match -> high score', () => {
    const r = scoreSampleFit(cand(), ctx());
    // tempo 1.0, key 1.0, genre 1.0, timbre null, energy 0.5
    // weights: 0.3 + 0.25 + 0.2 + 0.05 = 0.80; weighted = 0.3+0.25+0.2+0.025 = 0.775
    // score = 0.775 / 0.80 = 0.96875
    expect(r.score).toBeCloseTo(0.96875, 4);
    expect(r.dimensions.tempo).toBeCloseTo(1.0, 4);
    expect(r.dimensions.key).toBeCloseTo(1.0, 4);
    expect(r.dimensions.genre).toBeGreaterThan(0.9);
    expect(r.dimensions.timbre).toBeNull();
    expect(r.dimensions.energy).toBe(0.5);
    expect(r.transition).toBe('same');
  });

  it('partial match: tempo+key perfect, genre weak, timbre missing', () => {
    const r = scoreSampleFit(
      cand({ tags: ['unknownsoup'] }),
      ctx(),
    );
    expect(r.dimensions.tempo).toBeCloseTo(1.0, 4);
    expect(r.dimensions.key).toBeCloseTo(1.0, 4);
    expect(r.score).toBeLessThan(0.97);
    expect(r.score).toBeGreaterThan(0.5);
  });

  it('mid-range mix: off-tempo + relative key', () => {
    const r = scoreSampleFit(
      cand({ bpm: 134, key: { root: 'D#', mode: 'major' } }),
      ctx(),
    );
    expect(r.dimensions.tempo).toBeGreaterThan(0);
    expect(r.dimensions.tempo).toBeLessThan(1);
    // C minor (5A) → D# major (5B) = relative
    expect(r.transition).toBe('relative');
    expect(r.dimensions.key).toBeCloseTo(0.8, 4);
  });
});

describe('scoreSampleFit — break flags', () => {
  it('tempo break flag -> tempo dim null', () => {
    const r = scoreSampleFit(
      cand(),
      ctx({ breakFlags: { tempo: true, key: false, genre: false } }),
    );
    expect(r.dimensions.tempo).toBeNull();
    expect(r.warnings.some((w) => w.includes('tempo'))).toBe(true);
    expect(r.score).toBeGreaterThan(0);
  });

  it('key break flag -> key dim null', () => {
    const r = scoreSampleFit(
      cand(),
      ctx({ breakFlags: { tempo: false, key: true, genre: false } }),
    );
    expect(r.dimensions.key).toBeNull();
    expect(r.transition).toBeNull();
  });

  it('genre break flag -> genre dim null', () => {
    const r = scoreSampleFit(
      cand(),
      ctx({ breakFlags: { tempo: false, key: false, genre: true } }),
    );
    expect(r.dimensions.genre).toBeNull();
  });

  it('all three break flags + no references -> only energy contributes -> 0.5', () => {
    const r = scoreSampleFit(
      cand(),
      ctx({ breakFlags: { tempo: true, key: true, genre: true } }),
    );
    expect(r.dimensions.tempo).toBeNull();
    expect(r.dimensions.key).toBeNull();
    expect(r.dimensions.genre).toBeNull();
    expect(r.dimensions.timbre).toBeNull();
    expect(r.score).toBeCloseTo(0.5, 4);
  });

  it('break flag NEVER penalises with 0 — fixed-key match would have been 1.0; after flag score reflects the rest', () => {
    const baseline = scoreSampleFit(cand(), ctx());
    const flagged = scoreSampleFit(
      cand(),
      ctx({ breakFlags: { tempo: false, key: true, genre: false } }),
    );
    expect(flagged.score).toBeGreaterThan(0);
    // With key removed, denominator shrinks; remaining 1.0s still re-normalise high.
    expect(flagged.score).toBeGreaterThan(0.5);
    expect(flagged.score).not.toBe(baseline.score);
  });
});

describe('scoreSampleFit — tuning gate', () => {
  it("context.tuning='custom' -> key dim null with warning", () => {
    const r = scoreSampleFit(cand(), ctx({ tuning: 'custom' }));
    expect(r.dimensions.key).toBeNull();
    expect(r.warnings.some((w) => w.includes('12-TET'))).toBe(true);
  });

  it("'custom' tuning overrides even when both keys exist", () => {
    const r = scoreSampleFit(
      cand({ key: { root: 'A', mode: 'minor' } }),
      ctx({ tuning: 'custom' }),
    );
    expect(r.dimensions.key).toBeNull();
  });
});

describe('scoreSampleFit — null inputs', () => {
  it('no context.bpm -> tempo dim null', () => {
    const r = scoreSampleFit(cand(), ctx({ bpm: null }));
    expect(r.dimensions.tempo).toBeNull();
  });

  it('no candidate.bpm -> tempo dim null', () => {
    const r = scoreSampleFit(cand({ bpm: null }), ctx());
    expect(r.dimensions.tempo).toBeNull();
  });

  it('no context.key -> key dim null', () => {
    const r = scoreSampleFit(cand(), ctx({ key: null }));
    expect(r.dimensions.key).toBeNull();
  });

  it('no candidate.key -> key dim null', () => {
    const r = scoreSampleFit(cand({ key: null }), ctx());
    expect(r.dimensions.key).toBeNull();
  });

  it('no context.genre -> genre dim null with warning', () => {
    const r = scoreSampleFit(cand(), ctx({ genre: null }));
    expect(r.dimensions.genre).toBeNull();
    expect(r.warnings.some((w) => w.includes('genre'))).toBe(true);
  });
});

describe('scoreSampleFit — timbre', () => {
  function refItem(seed: number, label = 'ref'): ReferenceItem {
    return {
      id: `r${seed}`,
      source: 'sample',
      label,
      embedding: makeEmbedding(seed),
      addedAt: Date.now(),
    };
  }

  it('no references -> timbre null, no warning', () => {
    const r = scoreSampleFit(cand({ embedding: makeEmbedding(1) }), ctx());
    expect(r.dimensions.timbre).toBeNull();
    expect(r.warnings.some((w) => w.includes('timbre'))).toBe(false);
  });

  it('references present + candidate has no embedding -> timbre null with warning', () => {
    const r = scoreSampleFit(
      cand({ embedding: null }),
      ctx({ references: [refItem(1)] }),
    );
    expect(r.dimensions.timbre).toBeNull();
    expect(r.warnings.some((w) => w.includes('timbre'))).toBe(true);
  });

  it('perfectly matching embedding -> timbre ~1.0', () => {
    const emb = makeEmbedding(7);
    const r = scoreSampleFit(
      cand({ embedding: emb }),
      ctx({ references: [{ ...refItem(7, 'match'), embedding: emb }] }),
    );
    expect(r.dimensions.timbre).toBeCloseTo(1.0, 4);
    expect(r.reasons.some((s) => s.includes("'match'"))).toBe(true);
  });

  it('picks max across multiple references', () => {
    const emb = makeEmbedding(7);
    const r = scoreSampleFit(
      cand({ embedding: emb }),
      ctx({
        references: [
          { ...refItem(99, 'far'), embedding: makeEmbedding(99) },
          { ...refItem(7, 'near'), embedding: emb },
        ],
      }),
    );
    expect(r.dimensions.timbre).toBeCloseTo(1.0, 4);
    expect(r.reasons.some((s) => s.includes("'near'"))).toBe(true);
  });
});

describe('rankCandidates', () => {
  it('sorts desc by score', () => {
    const cs: Candidate[] = [
      cand({ id: 'a', bpm: 200, key: null, tags: ['rock'] }),
      cand({ id: 'b', bpm: 128, key: { root: 'C', mode: 'minor' }, tags: ['tech-house'] }),
      cand({ id: 'c', bpm: 140, key: null, tags: [] }),
    ];
    const ranked = rankCandidates(cs, ctx());
    expect(ranked[0].id).toBe('b');
    for (let i = 1; i < ranked.length; i += 1) {
      expect(ranked[i - 1].fit.score).toBeGreaterThanOrEqual(ranked[i].fit.score);
    }
  });

  it('preserves input order on score ties (stable)', () => {
    // Tie context: no bpm/key/genre means everything collapses to the same energy-only score.
    const cs: Candidate[] = [
      cand({ id: 'a', bpm: null, key: null, tags: [] }),
      cand({ id: 'b', bpm: null, key: null, tags: [] }),
      cand({ id: 'c', bpm: null, key: null, tags: [] }),
    ];
    const ranked = rankCandidates(cs, ctx({ bpm: null, key: null, genre: null }));
    expect(ranked.map((r) => r.id)).toEqual(['a', 'b', 'c']);
  });

  it('attaches fit to each candidate', () => {
    const ranked = rankCandidates([cand()], ctx());
    expect(ranked[0].fit.score).toBeGreaterThan(0);
    expect(ranked[0].fit.dimensions).toBeDefined();
  });
});

describe('parseSpliceKey', () => {
  it("'C minor' -> {C, minor}", () => {
    expect(parseSpliceKey('C minor')).toEqual({ root: 'C', mode: 'minor' });
  });

  it("'G# major' -> {G#, major}", () => {
    expect(parseSpliceKey('G# major')).toEqual({ root: 'G#', mode: 'major' });
  });

  it("'Cm' short form -> {C, minor}", () => {
    expect(parseSpliceKey('Cm')).toEqual({ root: 'C', mode: 'minor' });
  });

  it("'C#maj' short form -> {C#, major}", () => {
    expect(parseSpliceKey('C#maj')).toEqual({ root: 'C#', mode: 'major' });
  });

  it("'C' alone -> null (mode unknown)", () => {
    expect(parseSpliceKey('C')).toBeNull();
  });

  it('null/undefined/empty -> null', () => {
    expect(parseSpliceKey(null)).toBeNull();
    expect(parseSpliceKey(undefined)).toBeNull();
    expect(parseSpliceKey('')).toBeNull();
    expect(parseSpliceKey('   ')).toBeNull();
  });

  it("flat keys 'Bb major' -> {A#, major} (sharp equivalent)", () => {
    expect(parseSpliceKey('Bb major')).toEqual({ root: 'A#', mode: 'major' });
  });

  it("'Bbm' -> {A#, minor}", () => {
    expect(parseSpliceKey('Bbm')).toEqual({ root: 'A#', mode: 'minor' });
  });

  it("lowercase 'g# minor' -> {G#, minor}", () => {
    expect(parseSpliceKey('g# minor')).toEqual({ root: 'G#', mode: 'minor' });
  });

  it("garbage 'XYZ' -> null", () => {
    expect(parseSpliceKey('XYZ')).toBeNull();
  });

  it("unicode sharp '♯' normalised: 'C♯ minor' -> {C#, minor}", () => {
    expect(parseSpliceKey('C♯ minor')).toEqual({ root: 'C#', mode: 'minor' });
  });
});
