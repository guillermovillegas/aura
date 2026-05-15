import { useRef, useState, useEffect } from 'react';

export function KnobControl({
  value,
  min,
  max,
  defaultValue,
  onChange,
  label,
}: {
  value: number;
  min: number;
  max: number;
  defaultValue: number;
  onChange: (v: number) => void;
  label?: string;
}) {
  const dragRef = useRef<{ startY: number; startVal: number } | null>(null);
  const [local, setLocal] = useState(value);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing controlled prop into local drag state; safe because it only runs when value actually changes
  useEffect(() => setLocal(value), [value]);

  const pct = (local - min) / (max - min);
  const angle = -135 + pct * 270;

  function onPointerDown(e: React.PointerEvent) {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = { startY: e.clientY, startVal: local };
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragRef.current) return;
    const dy = dragRef.current.startY - e.clientY;
    const range = max - min;
    const next = Math.max(min, Math.min(max, dragRef.current.startVal + (dy / 200) * range));
    setLocal(next);
    onChange(next);
  }
  function onPointerUp(e: React.PointerEvent) {
    dragRef.current = null;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  }
  function onDoubleClick() {
    setLocal(defaultValue);
    onChange(defaultValue);
  }

  return (
    <div className="inline-flex flex-col items-center gap-1 select-none">
      <div
        className="w-7 h-7 rounded-full bg-gradient-to-br from-bg-3 to-bg-2 border-2 border-text-5 relative cursor-ns-resize"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onDoubleClick={onDoubleClick}
      >
        <div
          className="absolute top-1 left-1/2 w-0.5 h-2 bg-accent"
          style={{
            transformOrigin: 'center 10px',
            transform: `translateX(-50%) rotate(${angle}deg)`,
          }}
        />
      </div>
      {label && <div className="text-[8px] text-text-4 uppercase tracking-wider">{label}</div>}
    </div>
  );
}
