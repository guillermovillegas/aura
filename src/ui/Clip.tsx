import type { ClipIR } from '@/ir/schema';
import { cn } from '@/lib/utils';

const COLOR_BY_KIND: Record<string, string> = {
  drum: 'bg-gradient-to-br from-tk-drums to-[#ff5e7a]',
  bass: 'bg-gradient-to-br from-tk-bass to-[#4a6bff]',
  keys: 'bg-gradient-to-br from-tk-keys to-[#9b5fff]',
  synth: 'bg-gradient-to-br from-tk-synth to-[#ffa84a]',
  sample: 'bg-gradient-to-br from-tk-vox to-[#3ddc97]',
  audio: 'bg-gradient-to-br from-tk-vox to-[#3ddc97]',
};

export function Clip({
  clip,
  kind,
  totalBars,
  onClick,
}: {
  clip: ClipIR;
  kind: string;
  totalBars: number;
  onClick?: () => void;
}) {
  const left = (clip.start / totalBars) * 100;
  const width = (clip.length / totalBars) * 100;
  return (
    <div
      onClick={onClick}
      className={cn(
        'absolute top-2 bottom-2 rounded px-2 py-1 cursor-pointer overflow-hidden text-2xs',
        COLOR_BY_KIND[kind] ?? 'bg-bg-3',
      )}
      style={{ left: `${left}%`, width: `${width}%` }}
    >
      <div className="font-semibold text-black/85 truncate">{clip.pattern ?? 'clip'}</div>
    </div>
  );
}
