import { describe, it, expect } from 'vitest';
import { findEntries, SPV } from '@/spv/data';
import type { SpvEntry, SpvAction } from '@/spv/types';

describe('SPV', () => {
  it('has at least 60 entries', () => {
    expect(findEntries('').length).toBeGreaterThanOrEqual(60);
  });
  it('finds "warm" in bass context', () => {
    const matches = findEntries('warm bass');
    const e = matches.find((m: SpvEntry) => m.word === 'warm' && m.context.includes('bass'));
    expect(e).toBeDefined();
    expect(e!.actions.length).toBeGreaterThan(0);
  });
  it('finds "punchy" in drums context', () => {
    const matches = findEntries('punchy drums');
    const e = matches.find((m: SpvEntry) => m.word === 'punchy' && m.context.includes('drums'));
    expect(e).toBeDefined();
  });

  it('every entry has a non-empty actions array and rationale', () => {
    for (const e of SPV) {
      expect(e.actions.length).toBeGreaterThan(0);
      expect(e.rationale.length).toBeGreaterThan(0);
      expect(e.context.length).toBeGreaterThan(0);
    }
  });

  it('finds "trap" entry for drum context', () => {
    const matches = findEntries('trap drums');
    const e = matches.find((m: SpvEntry) => m.word === 'trap');
    expect(e).toBeDefined();
    expect(e!.actions.some((a: SpvAction) => a.kind === 'addFx')).toBe(true);
  });

  it('matches words on whole-word boundaries, not substrings', () => {
    // "round" is a real SPV word; "surround"/"around" must NOT match it.
    const around = findEntries('make it sound less around-ish');
    expect(around.some((m: SpvEntry) => m.word === 'round')).toBe(false);
    // But a genuine "round" token does match.
    const round = findEntries('give the bass a round tone');
    expect(round.some((m: SpvEntry) => m.word === 'round')).toBe(true);
  });

  it('does not match the "keys" context inside "monkeys"', () => {
    const m = findEntries('this sounds like monkeys');
    expect(m.some((e: SpvEntry) => e.context.includes('keys') && !e.context.includes('*'))).toBe(
      false,
    );
  });

  it('finds "shoegaze" via wildcard context', () => {
    const e = SPV.find((x: SpvEntry) => x.word === 'shoegaze');
    expect(e).toBeDefined();
    // It should add chorus + reverb
    const fxTypes = e!.actions
      .filter((a: SpvAction) => a.kind === 'addFx')
      .map((a) => (a as { fxType: string }).fxType);
    expect(fxTypes).toContain('chorus');
    expect(fxTypes).toContain('reverb');
  });
});
