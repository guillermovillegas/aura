import { describe, it, expect, beforeEach } from 'vitest';
import {
  deriveSessionContext,
  loadTempoBucket,
  __resetTempoBucketCacheForTests,
  type SessionStateReadback,
  type TrackNameLite,
} from '@/agent/context-derive';
import { __resetGenreGraphCacheForTests } from '@/agent/genre-graph';
import {
  clearContext,
  getCurrentContext,
  setBreakFlag,
  setCurrentContext,
  defaultBreakFlags,
} from '@/agent/context';

const noLom = async (): Promise<SessionStateReadback | null> => null;
const noTracks = async (): Promise<TrackNameLite[]> => [];

describe('deriveSessionContext: genre inference ladder', () => {
  beforeEach(() => {
    __resetTempoBucketCacheForTests();
    __resetGenreGraphCacheForTests();
    clearContext();
  });

  it('matches a multi-word genre in recent chat (tech house)', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: ["I'm making a tech house track tonight"] },
      { readSessionState: noLom, readTrackNames: noTracks },
    );
    expect(ctx.genre).toBe('tech-house');
  });

  it('matches a hyphenated slug directly (tech-house)', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: ['tech-house, please'] },
      { readSessionState: noLom, readTrackNames: noTracks },
    );
    expect(ctx.genre).toBe('tech-house');
  });

  it('prefers the multi-word match "deep house" over "house"', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: ['this is a deep house vibe'] },
      { readSessionState: noLom, readTrackNames: noTracks },
    );
    expect(ctx.genre).toBe('deep-house');
  });

  it('falls back to track names when chat history is empty', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: [''] },
      {
        readSessionState: noLom,
        readTrackNames: async () => [{ name: 'tech house drums' }],
      },
    );
    expect(ctx.genre).toBe('tech-house');
  });

  it('falls back to tempo bucket when no text mentions a genre', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: ['hey'] },
      {
        readSessionState: async () => ({
          bpm: 128,
          scaleRoot: null,
          scaleMode: null,
          tuning: '12-TET',
          projectPath: null,
        }),
        readTrackNames: noTracks,
      },
    );
    // 128 BPM should resolve to *some* genre from the corpus (house/tech-house
    // family is in this bucket). Don't hardcode which one — just confirm
    // we got a non-null hit that comes from the bucket.
    expect(ctx.genre).not.toBeNull();
    const bucket = loadTempoBucket();
    expect(bucket.get(128)?.has(ctx.genre!)).toBe(true);
  });

  it('returns null genre when no signals are present', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: [''] },
      { readSessionState: noLom, readTrackNames: noTracks },
    );
    expect(ctx.genre).toBeNull();
  });
});

describe('deriveSessionContext: tuning gate', () => {
  beforeEach(() => {
    __resetTempoBucketCacheForTests();
    __resetGenreGraphCacheForTests();
    clearContext();
  });

  it('flags custom tuning when LOM reports a non-12-TET system', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: [''] },
      {
        readSessionState: async () => ({
          bpm: 120,
          scaleRoot: 0,
          scaleMode: 'minor',
          tuning: 'Just Intonation',
          projectPath: null,
        }),
        readTrackNames: noTracks,
      },
    );
    expect(ctx.tuning).toBe('custom');
  });

  it('keeps 12-TET default when LOM is unavailable', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: [''] },
      { readSessionState: noLom, readTrackNames: noTracks },
    );
    expect(ctx.tuning).toBe('12-TET');
  });

  it('treats "Equal" tuning as 12-TET', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: [''] },
      {
        readSessionState: async () => ({
          bpm: null,
          scaleRoot: null,
          scaleMode: null,
          tuning: 'Equal',
          projectPath: null,
        }),
        readTrackNames: noTracks,
      },
    );
    expect(ctx.tuning).toBe('12-TET');
  });
});

describe('deriveSessionContext: section inference', () => {
  beforeEach(() => {
    __resetTempoBucketCacheForTests();
    __resetGenreGraphCacheForTests();
    clearContext();
  });

  it('detects "drop" in recent messages', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: ["let's build the drop"] },
      { readSessionState: noLom, readTrackNames: noTracks },
    );
    expect(ctx.section).toBe('drop');
  });

  it('detects "breakdown"', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: ['cut to a breakdown here'] },
      { readSessionState: noLom, readTrackNames: noTracks },
    );
    expect(ctx.section).toBe('breakdown');
  });

  it('defaults to "unknown"', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: ['something else entirely'] },
      { readSessionState: noLom, readTrackNames: noTracks },
    );
    expect(ctx.section).toBe('unknown');
  });
});

describe('deriveSessionContext: key + bpm + projectKey', () => {
  beforeEach(() => {
    __resetTempoBucketCacheForTests();
    __resetGenreGraphCacheForTests();
    clearContext();
  });

  it('maps integer scale root + string mode to KeyOf', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: [''] },
      {
        readSessionState: async () => ({
          bpm: 124,
          scaleRoot: 1,
          scaleMode: 'minor',
          tuning: '12-TET',
          projectPath: '/Users/x/Music/Ableton/Demo Project/Demo.als',
        }),
        readTrackNames: noTracks,
      },
    );
    expect(ctx.bpm).toBe(124);
    expect(ctx.key).toEqual({ root: 'C#', mode: 'minor' });
    expect(ctx.projectKey).toBe('/Users/x/Music/Ableton/Demo Project/Demo.als');
  });

  it('maps integer mode (0/1) correctly', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: [''] },
      {
        readSessionState: async () => ({
          bpm: 120,
          scaleRoot: 0,
          scaleMode: 0, // 0 → major
          tuning: '12-TET',
          projectPath: null,
        }),
        readTrackNames: noTracks,
      },
    );
    expect(ctx.key).toEqual({ root: 'C', mode: 'major' });
  });

  it('returns null fields and default tuning when LOM has nothing', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: [] },
      { readSessionState: noLom, readTrackNames: noTracks },
    );
    expect(ctx.bpm).toBeNull();
    expect(ctx.key).toBeNull();
    expect(ctx.projectKey).toBeNull();
    expect(ctx.tuning).toBe('12-TET');
    expect(ctx.breakFlags).toEqual(defaultBreakFlags());
  });
});

describe('SessionContext store', () => {
  beforeEach(() => clearContext());

  it('round-trips setCurrentContext / getCurrentContext', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: [''] },
      { readSessionState: noLom, readTrackNames: noTracks },
    );
    setCurrentContext(ctx);
    expect(getCurrentContext()).toBe(ctx);
  });

  it('setBreakFlag mutates the current context', async () => {
    const ctx = await deriveSessionContext(
      { recentUserMessages: [''] },
      { readSessionState: noLom, readTrackNames: noTracks },
    );
    setCurrentContext(ctx);
    setBreakFlag('genre', true);
    expect(getCurrentContext()!.breakFlags.genre).toBe(true);
  });
});

describe('loadTempoBucket', () => {
  beforeEach(() => {
    __resetTempoBucketCacheForTests();
  });

  it('builds a non-empty BPM → genres map from the real corpus', () => {
    const bucket = loadTempoBucket();
    expect(bucket.size).toBeGreaterThan(0);
    // 174 BPM lives in the drum-and-bass tempo block.
    expect(bucket.get(174)?.has('drum-and-bass')).toBe(true);
  });
});
