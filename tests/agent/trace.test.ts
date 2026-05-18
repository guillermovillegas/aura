import { describe, it, expect } from 'vitest';
import { djb2Hex, truncate, uuidv4 } from '@/agent/trace';

describe('djb2Hex', () => {
  it('is deterministic for the same input', () => {
    expect(djb2Hex('hello world')).toBe(djb2Hex('hello world'));
  });

  it('differs for different inputs', () => {
    expect(djb2Hex('a')).not.toBe(djb2Hex('b'));
    expect(djb2Hex('hello world')).not.toBe(djb2Hex('hello world!'));
  });

  it('returns an 8-char hex string', () => {
    const h = djb2Hex('any input here');
    expect(h).toMatch(/^[0-9a-f]{8}$/);
  });

  it('returns a stable known value (regression)', () => {
    // Locking in the seed/algorithm so future refactors don't silently
    // invalidate every prompt fingerprint already in users' databases.
    expect(djb2Hex('')).toBe('00001505');
  });
});

describe('uuidv4', () => {
  it('matches the v4 shape', () => {
    const id = uuidv4();
    expect(id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
  it('produces unique values across calls', () => {
    const ids = new Set(Array.from({ length: 50 }, () => uuidv4()));
    expect(ids.size).toBe(50);
  });
});

describe('truncate', () => {
  it('leaves short strings untouched', () => {
    expect(truncate('abc', 10)).toBe('abc');
  });
  it('appends an ellipsis when truncating', () => {
    expect(truncate('abcdefghij', 3)).toBe('abc…');
  });
});
