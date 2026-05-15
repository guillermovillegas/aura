import type { ProjectIR } from '@/ir/schema';
import { irToStrudel } from '@/ir/transpile';
import { audioBufferToWav } from './encode';

/**
 * Offline render of a single solo-isolated track to a stereo PCM buffer.
 *
 * Strudel's offline-rendering surface is version-dependent. As of @strudel/core@1.2.6
 * no `renderPattern` / `getAudio` export exists in the bundled ESM (see
 * docs/research/scaffolding-notes.md for the export-name probe). This function
 * therefore probes the loaded module for any plausible offline-render entry-point
 * and throws a clear error if none is found, rather than crashing on import.
 */
async function renderTrackToBuffer(
  project: ProjectIR,
  soloIdx: number,
  durationSec: number,
): Promise<AudioBuffer> {
  const soloed: ProjectIR = {
    ...project,
    tracks: project.tracks.map((t, i) => ({
      ...t,
      mixer: { ...t.mixer, solo: i === soloIdx, mute: false },
    })),
  };
  const code = irToStrudel(soloed);
  const sampleRate = 44100;
  const length = Math.ceil(sampleRate * durationSec);
  const off = new OfflineAudioContext(2, length, sampleRate);

  // Probe for any offline-render API on @strudel/core. Different 1.x releases
  // have exposed `renderPattern`, `getAudio`, or none at all.
  type StrudelCoreShape = {
    renderPattern?: (code: string, ctx: BaseAudioContext) => Promise<unknown>;
    getAudio?: (code: string, ctx: BaseAudioContext) => Promise<unknown>;
  };
  // @ts-expect-error — @strudel/core ships no type declarations
  const mod = (await import('@strudel/core')) as unknown as StrudelCoreShape;
  const render =
    typeof mod.renderPattern === 'function'
      ? mod.renderPattern.bind(mod)
      : typeof mod.getAudio === 'function'
        ? mod.getAudio.bind(mod)
        : null;
  if (!render) {
    throw new Error(
      'Strudel offline renderer unavailable in this @strudel/core build. ' +
        'WAV stem export requires renderPattern/getAudio (deferred to v1.1).',
    );
  }
  await render(code, off);
  return await off.startRendering();
}

export async function renderStems(
  project: ProjectIR,
  durationSec: number,
): Promise<{ trackId: string; wav: Uint8Array }[]> {
  const results: { trackId: string; wav: Uint8Array }[] = [];
  for (let i = 0; i < project.tracks.length; i++) {
    const buf = await renderTrackToBuffer(project, i, durationSec);
    const wav = new Uint8Array(audioBufferToWav(buf));
    results.push({ trackId: project.tracks[i].id, wav });
  }
  return results;
}
