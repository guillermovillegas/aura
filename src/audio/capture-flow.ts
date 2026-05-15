import { blobToWav } from './encode';
import { analyzeCapture } from '@/lib/bridge';
import { quantizeNotes, keySnapNotes } from './quantize';
import { decideRouting } from './route';
import { notesToPattern } from './notes-to-pattern';
import { useIRStore } from '@/ir/store';
import { applyToolCall } from '@/ir/tools';

export async function processCapture(
  blob: Blob,
): Promise<{ trackId: string; clipId: string; summary: string }> {
  const project = useIRStore.getState().project;
  const wav = await blobToWav(blob, 22050);
  const result = await analyzeCapture({
    wavBytes: wav,
    sessionTempo: project.meta.tempo,
    sessionKeyRoot: project.meta.key.root,
    sessionMode: project.meta.key.mode,
  });

  const avgPitch =
    result.notes.length > 0
      ? result.notes.reduce((a, n) => a + n.pitch_midi, 0) / result.notes.length
      : 0;
  const route = decideRouting(result.kind, project.tracks, avgPitch);

  const trackId = `t${project.tracks.length + 1}`;
  if (route.createNew) {
    applyToolCall({
      name: 'addTrack',
      input: {
        id: trackId,
        name: route.suggestedName,
        kind: route.targetKind,
        color: '#9b5fff',
        kitId: '909',
      },
    });
  }

  const beatboxHits: ('kick' | 'snare' | 'hat')[] | undefined =
    result.kind === 'beatbox'
      ? result.onsets.map((_, i) => (i % 2 === 0 ? 'kick' : 'hat'))
      : undefined;

  const quantized = quantizeNotes(result.notes, project.meta.tempo, 16, 0.8);
  const snapped = keySnapNotes(
    quantized,
    project.meta.key.root,
    project.meta.key.mode,
    1.0,
  );
  const pattern = notesToPattern(
    snapped.map((n) => ({ ...n })),
    project.meta.tempo,
    16,
    16,
    beatboxHits,
  );

  const clipId = `c${Date.now()}`;
  applyToolCall({
    name: 'addClip',
    input: { trackId, id: clipId, start: 0, length: 4, pattern },
  });

  const summary = `Captured ${result.kind} (${result.notes.length} notes, ${result.onsets.length} onsets) → ${route.suggestedName}, quantized 80% & snapped to ${project.meta.key.root}${project.meta.key.mode === 'minor' ? 'm' : ''}.`;
  return { trackId, clipId, summary };
}
