import { describe, it, expect, vi } from 'vitest';
import { createRecorder } from '@/audio/recorder';

describe('audio recorder', () => {
  it('exposes arm, stop, isArmed', () => {
    const r = createRecorder();
    expect(typeof r.arm).toBe('function');
    expect(typeof r.stop).toBe('function');
    expect(r.isArmed()).toBe(false);
  });

  it('isArmed flips to true after arm()', async () => {
    const r = createRecorder();
    // mock getUserMedia
    (globalThis.navigator as unknown as { mediaDevices: unknown }).mediaDevices = {
      getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop: vi.fn() }] }),
    };
    (globalThis as unknown as { MediaRecorder: unknown }).MediaRecorder = vi
      .fn()
      .mockImplementation(() => ({
        start: vi.fn(),
        stop: vi.fn(),
        state: 'recording',
        ondataavailable: null,
        onstop: null,
      })) as unknown as typeof MediaRecorder;
    (globalThis as unknown as { AudioContext: unknown }).AudioContext = vi
      .fn()
      .mockImplementation(() => ({
        createMediaStreamSource: () => ({ connect: vi.fn() }),
        createAnalyser: () => ({
          fftSize: 512,
          getByteTimeDomainData: vi.fn(),
          connect: vi.fn(),
        }),
      })) as unknown as typeof AudioContext;
    (globalThis as unknown as { requestAnimationFrame: unknown }).requestAnimationFrame = vi.fn();
    await r.arm();
    expect(r.isArmed()).toBe(true);
  });
});
