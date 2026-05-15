import type { TrackIR } from '@/ir/schema';

export function trackOrbitIndex(tracks: TrackIR[], trackId: string): number {
  return tracks.findIndex((t) => t.id === trackId);
}
