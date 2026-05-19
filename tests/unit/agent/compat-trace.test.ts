import { describe, it, expect } from 'vitest';
import {
  buildContextSnapshot,
  buildCompatSearch,
  COMPAT_CANDIDATE_CAP,
} from '@/agent/trace';
import type { SessionContext, ReferenceItem } from '@/agent/context';
import type { ScoreResult } from '@/agent/score';

function ctx(overrides: Partial<SessionContext> = {}): SessionContext {
  return {
    bpm: 126,
    key: { root: 'C#', mode: 'minor' },
    genre: 'tech-house',
    section: 'drop',
    tuning: '12-TET',
    references: [],
    breakFlags: { genre: false, key: false, tempo: false },
    projectKey: '/path/to/song.als',
    derivedAt: 1_700_000_000_000,
    ...overrides,
  };
}

function fit(score: number, overrides: Partial<ScoreResult> = {}): ScoreResult {
  return {
    score,
    dimensions: {
      tempo: 0.97,
      key: 0.85,
      genre: 1.0,
      timbre: null,
      energy: 0.5,
    },
    reasons: ['tempo 126/126 (direct, 0%)'],
    warnings: [],
    transition: 'same key',
    ...overrides,
  };
}

function ranked(
  n: number,
): Array<{ id: string; source: 'local' | 'splice'; fit: ScoreResult }> {
  const out: Array<{ id: string; source: 'local' | 'splice'; fit: ScoreResult }> = [];
  for (let i = 0; i < n; i += 1) {
    out.push({
      id: `cand-${i}`,
      source: i % 2 === 0 ? 'local' : 'splice',
      fit: fit(1 - i * 0.01),
    });
  }
  return out;
}

describe('buildContextSnapshot', () => {
  it('captures the full SessionContext shape and strips embeddings', () => {
    const refs: ReferenceItem[] = [
      {
        id: 'r1',
        source: 'sample',
        label: 'ref1.wav',
        embedding: new Array(512).fill(0.1),
        addedAt: 1,
      },
      {
        id: 'r2',
        source: 'preset',
        label: 'ref2.adv',
        embedding: new Array(512).fill(0.2),
        addedAt: 2,
      },
    ];
    const snap = buildContextSnapshot(ctx({ references: refs }));
    expect(snap.bpm).toBe(126);
    expect(snap.key).toEqual({ root: 'C#', mode: 'minor' });
    expect(snap.genre).toBe('tech-house');
    expect(snap.section).toBe('drop');
    expect(snap.tuning).toBe('12-TET');
    expect(snap.projectKey).toBe('/path/to/song.als');
    expect(snap.breakFlags).toEqual({ genre: false, key: false, tempo: false });
    expect(snap.referenceCount).toBe(2);
    // Critical: no embedding leakage.
    expect(JSON.stringify(snap)).not.toContain('"embedding"');
    expect(JSON.stringify(snap)).not.toContain('0.1');
  });

  it('passes through nulls for missing bpm/key/genre', () => {
    const snap = buildContextSnapshot(
      ctx({ bpm: null, key: null, genre: null, projectKey: null }),
    );
    expect(snap.bpm).toBeNull();
    expect(snap.key).toBeNull();
    expect(snap.genre).toBeNull();
    expect(snap.projectKey).toBeNull();
    expect(snap.referenceCount).toBe(0);
  });

  it('reflects break flags accurately', () => {
    const snap = buildContextSnapshot(
      ctx({ breakFlags: { genre: true, key: false, tempo: true } }),
    );
    expect(snap.breakFlags).toEqual({ genre: true, key: false, tempo: true });
  });
});

describe('buildCompatSearch', () => {
  it('preserves order and only emits documented fields per candidate', () => {
    const r = ranked(3);
    const search = buildCompatSearch(ctx(), 'findSample', 'jersey kick', r);
    expect(search.tool).toBe('findSample');
    expect(search.query).toBe('jersey kick');
    expect(search.candidates).toHaveLength(3);
    expect(search.candidates.map((c) => c.id)).toEqual([
      'cand-0',
      'cand-1',
      'cand-2',
    ]);
    expect(search.candidates[0]).toEqual({
      id: 'cand-0',
      source: 'local',
      score: 1,
      dimensions: {
        tempo: 0.97,
        key: 0.85,
        genre: 1.0,
        timbre: null,
        energy: 0.5,
      },
      reasons: ['tempo 126/126 (direct, 0%)'],
      transition: 'same key',
    });
    // rankedAt is a recent epoch ms.
    expect(search.rankedAt).toBeGreaterThan(1_700_000_000_000);
    // Documented fields only — no warnings/bpm/key/tags leaked.
    const keys = Object.keys(search.candidates[0]).sort();
    expect(keys).toEqual(
      ['id', 'source', 'score', 'dimensions', 'reasons', 'transition'].sort(),
    );
  });

  it('caps candidate snapshots at COMPAT_CANDIDATE_CAP', () => {
    const r = ranked(COMPAT_CANDIDATE_CAP + 7);
    const search = buildCompatSearch(ctx(), 'splice_search', 'big', r);
    expect(search.candidates).toHaveLength(COMPAT_CANDIDATE_CAP);
    expect(search.candidates[0].id).toBe('cand-0');
    expect(search.candidates[COMPAT_CANDIDATE_CAP - 1].id).toBe(
      `cand-${COMPAT_CANDIDATE_CAP - 1}`,
    );
  });

  it('handles empty ranked input', () => {
    const search = buildCompatSearch(ctx(), 'findSample', 'q', []);
    expect(search.candidates).toEqual([]);
    expect(search.tool).toBe('findSample');
  });
});
