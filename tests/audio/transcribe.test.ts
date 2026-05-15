import { describe, it, expect, vi, beforeEach } from 'vitest';

const invokeMock = vi.fn();

vi.mock('@tauri-apps/api/core', () => ({
  invoke: (cmd: string, args: unknown) => invokeMock(cmd, args),
}));

describe('transcribeAudio bridge', () => {
  beforeEach(() => {
    invokeMock.mockReset();
  });

  it('calls the transcribe_audio command with wavBytes as a numeric array', async () => {
    invokeMock.mockResolvedValueOnce('hello world');
    const { transcribeAudio } = await import('@/lib/bridge');
    const wav = new Uint8Array([1, 2, 3, 4]);
    const result = await transcribeAudio(wav);
    expect(result).toBe('hello world');
    expect(invokeMock).toHaveBeenCalledTimes(1);
    const [cmd, args] = invokeMock.mock.calls[0] as [string, { wavBytes: number[] }];
    expect(cmd).toBe('transcribe_audio');
    expect(Array.isArray(args.wavBytes)).toBe(true);
    expect(args.wavBytes).toEqual([1, 2, 3, 4]);
  });

  it('returns the empty string when the backend produces no text', async () => {
    invokeMock.mockResolvedValueOnce('');
    const { transcribeAudio } = await import('@/lib/bridge');
    const result = await transcribeAudio(new Uint8Array());
    expect(result).toBe('');
  });

  it('propagates AuraError-shaped errors from the backend', async () => {
    invokeMock.mockRejectedValueOnce({ kind: 'config', message: 'whisper model missing' });
    const { transcribeAudio } = await import('@/lib/bridge');
    await expect(transcribeAudio(new Uint8Array([0]))).rejects.toMatchObject({
      kind: 'config',
    });
  });
});
