import { useIRStore } from '@/ir/store';
import { MixerStrip } from './MixerStrip';

export function Mixer() {
  const tracks = useIRStore((s) => s.project.tracks);
  return (
    <div className="flex gap-1.5 p-2 bg-bg-1 border-t border-line overflow-x-auto h-[120px]">
      {tracks.map((t) => (
        <MixerStrip key={t.id} track={t} />
      ))}
    </div>
  );
}
