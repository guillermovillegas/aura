import { useState, useEffect } from 'react';
import type { ClipIR, TrackIR } from '@/ir/schema';
import { useIRStore } from '@/ir/store';

/**
 * Editor for a single clip. Right now: pattern text editor (Strudel
 * mini-notation), start/length numeric inputs, quantize/keysnap strength
 * sliders. Piano-roll for note-based clips is v1.1.
 */
export function ClipDetail({ clip, track }: { clip: ClipIR; track: TrackIR }) {
  const editClipPattern = useIRStore((s) => s.editClipPattern);
  const quantizeClip = useIRStore((s) => s.quantizeClip);
  const keySnapClip = useIRStore((s) => s.keySnapClip);

  const [pattern, setPattern] = useState(clip.pattern ?? '');
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing controlled prop into local edit-buffer when the inspected clip changes
    setPattern(clip.pattern ?? '');
  }, [clip.pattern, clip.id]);

  function commitPattern() {
    if (pattern !== (clip.pattern ?? '')) editClipPattern(clip.id, pattern);
  }

  const quantize = clip.meta.quantize ?? 1;
  const keySnap = clip.meta.keySnap ?? 1;

  return (
    <div className="grid grid-cols-[1fr_280px] gap-4 h-full">
      <div className="flex flex-col gap-3">
        <div>
          <label className="text-2xs uppercase tracking-wider text-text-3 block mb-1">
            Pattern (Strudel mini-notation)
          </label>
          <textarea
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            onBlur={commitPattern}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                commitPattern();
                (e.target as HTMLTextAreaElement).blur();
              }
            }}
            spellCheck={false}
            className="w-full bg-bg-3 border border-line text-xs px-3 py-2 rounded text-text-1 font-mono leading-relaxed resize-none h-32 focus:outline-none focus:border-accent"
            placeholder={track.kind === 'drum' ? 'bd ~ sd ~ bd bd sd ~' : 'c4 eb4 g4 c5'}
          />
          <div className="text-[10px] text-text-4 mt-1">
            ⌘+Enter to commit · changes auto-commit on blur
          </div>
        </div>

        {clip.notes && clip.notes.length > 0 && (
          <div>
            <label className="text-2xs uppercase tracking-wider text-text-3 block mb-1">
              {clip.notes.length} note{clip.notes.length === 1 ? '' : 's'} (captured)
            </label>
            <div className="bg-bg-3 border border-line rounded p-2 max-h-24 overflow-auto">
              <div className="text-[10px] font-mono text-text-2 leading-snug">
                {clip.notes.slice(0, 12).map((n, i) => (
                  <span key={i} className="inline-block mr-3">
                    pitch:{n.pitch} @{n.start.toFixed(2)}b
                  </span>
                ))}
                {clip.notes.length > 12 && (
                  <span className="text-text-4">…+{clip.notes.length - 12} more</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <div className="bg-bg-3 border border-line rounded p-3">
          <div className="text-2xs uppercase tracking-wider text-text-3 mb-2">Position</div>
          <div className="grid grid-cols-2 gap-2 text-2xs">
            <Field label="Start (bars)" value={clip.start.toFixed(2)} />
            <Field label="Length (bars)" value={clip.length.toFixed(2)} />
            <Field label="Source" value={clip.meta.sourceTake ?? '—'} />
            <Field label="Audio ref" value={clip.audioRef ? '✓' : '—'} />
          </div>
        </div>

        <div className="bg-bg-3 border border-line rounded p-3 flex flex-col gap-3">
          <SliderField
            label="Quantize"
            value={quantize}
            onChange={(v) => quantizeClip(clip.id, v)}
          />
          <SliderField
            label="Key snap"
            value={keySnap}
            onChange={(v) => keySnapClip(clip.id, v)}
          />
          <div className="text-[10px] text-text-4">
            v1: these update metadata only. Re-quantization from the raw take comes in v1.1.
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] text-text-4 uppercase tracking-wider">{label}</div>
      <div className="text-xs text-text-1 truncate">{value}</div>
    </div>
  );
}

function SliderField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-2xs uppercase tracking-wider text-text-3">{label}</span>
        <span className="text-2xs text-text-1 tabular-nums">{Math.round(value * 100)}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-accent"
      />
    </div>
  );
}
