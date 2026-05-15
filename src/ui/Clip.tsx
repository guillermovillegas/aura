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
  selected,
  onClick,
}: {
  clip: ClipIR;
  kind: string;
  totalBars: number;
  selected?: boolean;
  onClick?: () => void;
}) {
  const left = (clip.start / totalBars) * 100;
  const width = (clip.length / totalBars) * 100;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      className={cn(
        'absolute top-2 bottom-2 rounded px-2 py-1 cursor-pointer overflow-hidden text-2xs text-left border-0',
        COLOR_BY_KIND[kind] ?? 'bg-bg-3',
        selected && 'ring-2 ring-accent ring-offset-1 ring-offset-bg-1 shadow-[0_4px_14px_rgba(255,174,0,0.35)]',
      )}
      style={{ left: `${left}%`, width: `${width}%` }}
    >
      <div className="font-semibold text-black/85 truncate">{clip.pattern ?? 'clip'}</div>
      {clip.meta.sourceTake && (
        <div className="text-[9px] text-black/60 truncate">{clip.meta.sourceTake}</div>
      )}
    </button>
  );
}
