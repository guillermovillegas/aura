import { describe, it, expect, beforeEach } from 'vitest';
import {
  loadGenreGraph,
  graphDistance,
  genreFit,
  __resetGenreGraphCacheForTests,
} from '@/agent/genre-graph';

describe('genre-graph: loader', () => {
  beforeEach(() => {
    __resetGenreGraphCacheForTests();
  });

  it('loads a non-empty graph from the real corpus', () => {
    const g = loadGenreGraph();
    expect(g.length).toBeGreaterThan(0);
  });

  it('loads at least 100 genre nodes from the real corpus', () => {
    const g = loadGenreGraph();
    expect(g.length).toBeGreaterThanOrEqual(100);
  });

  it('every node has an id matching a lowercase slug', () => {
    const g = loadGenreGraph();
    for (const n of g) {
      expect(n.id).toMatch(/^[a-z0-9][a-z0-9-]*$/);
      expect(n.title.length).toBeGreaterThan(0);
    }
  });

  it('tech-house node has expected related/tags/synonyms', () => {
    const g = loadGenreGraph();
    const node = g.find((n) => n.id === 'tech-house');
    expect(node).toBeDefined();
    expect(node!.related).toEqual(expect.arrayContaining(['house', 'techno', 'deep-house']));
    expect(node!.tags).toEqual(expect.arrayContaining(['house', 'techno', 'electronic']));
    expect(node!.synonyms).toEqual(expect.arrayContaining(['rolling tech']));
  });

  it('loader is idempotent for the default path', () => {
    const a = loadGenreGraph();
    const b = loadGenreGraph();
    expect(a).toBe(b); // same reference — cached
  });
});

describe('genre-graph: graphDistance', () => {
  beforeEach(() => {
    __resetGenreGraphCacheForTests();
  });

  it('self-distance is 0', () => {
    expect(graphDistance('tech-house', 'tech-house')).toBe(0);
  });

  it('tech-house -> house is 1 (direct related)', () => {
    expect(graphDistance('tech-house', 'house')).toBe(1);
  });

  it('tech-house -> deep-house is 1 (direct related)', () => {
    expect(graphDistance('tech-house', 'deep-house')).toBe(1);
  });

  it('tech-house -> acid-jazz is Infinity (disconnected neighbourhood)', () => {
    // acid-jazz only links to nu-jazz; nu-jazz has no edges.
    expect(graphDistance('tech-house', 'acid-jazz')).toBe(Infinity);
  });

  it('unknown slug returns Infinity', () => {
    expect(graphDistance('tech-house', 'not-a-real-genre-xyz')).toBe(Infinity);
    expect(graphDistance('also-fake', 'tech-house')).toBe(Infinity);
  });
});

describe('genre-graph: genreFit', () => {
  beforeEach(() => {
    __resetGenreGraphCacheForTests();
  });

  it('direct genre slug match returns 1.0', () => {
    const r = genreFit(['tech-house'], 'tech-house');
    expect(r.score).toBe(1.0);
    expect(r.matchedGenre).toBe('tech-house');
  });

  it('candidate in related[] returns 0.85', () => {
    const r = genreFit(['house'], 'tech-house');
    expect(r.score).toBeCloseTo(0.85);
    expect(r.matchedGenre).toBe('house');
  });

  it('deep-house is also at distance 1 from tech-house (0.85)', () => {
    const r = genreFit(['deep-house'], 'tech-house');
    expect(r.score).toBeCloseTo(0.85);
    expect(r.matchedGenre).toBe('deep-house');
  });

  it('synonym match against context genre yields 0.2', () => {
    const r = genreFit(['rolling tech'], 'tech-house');
    expect(r.score).toBeGreaterThanOrEqual(0.2);
    expect(r.matchedGenre).toBe('tech-house');
  });

  it('distant/disconnected genre slug scores 0', () => {
    const r = genreFit(['acid-jazz'], 'tech-house');
    expect(r.score).toBe(0);
  });

  it('shared tag without slug match yields 0.4', () => {
    // 'electronic' is a tag on tech-house but not a genre slug.
    const r = genreFit(['electronic'], 'tech-house');
    expect(r.score).toBeCloseTo(0.4);
    expect(r.matchedGenre).toBe('tech-house');
  });

  it('empty candidate list yields 0', () => {
    const r = genreFit([], 'tech-house');
    expect(r.score).toBe(0);
    expect(r.matchedGenre).toBeNull();
  });

  it('null context returns neutral 0.5', () => {
    const r = genreFit(['anything'], null);
    expect(r.score).toBe(0.5);
    expect(r.matchedGenre).toBeNull();
    expect(r.reasons).toContain('no context genre');
  });

  it('picks the strongest signal across multiple candidates', () => {
    // Weak ('electronic' tag → 0.4) and strong ('house' related → 0.85)
    // should both be evaluated; we should return the stronger one.
    const r = genreFit(['electronic', 'house'], 'tech-house');
    expect(r.score).toBeCloseTo(0.85);
    expect(r.matchedGenre).toBe('house');
  });

  it('case-insensitive on both candidate and context', () => {
    const r = genreFit(['House'], 'Tech-House');
    expect(r.score).toBeCloseTo(0.85);
  });

  it('unknown context genre returns 0', () => {
    const r = genreFit(['house'], 'definitely-not-a-genre');
    expect(r.score).toBe(0);
    expect(r.matchedGenre).toBeNull();
  });

  it('drill is unrelated to tech-house', () => {
    const r = genreFit(['drill'], 'tech-house');
    expect(r.score).toBe(0);
  });
});
