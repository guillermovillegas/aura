import { useEffect, useRef, useState } from 'react';
import { useIRStore } from '@/ir/store';

/**
 * Vertical line that slides across the timeline at playback speed.
 * Renders the current bar/beat number above the line.
 *
 * Positioning math: bars elapsed = (elapsedSec * bpm / 60) / (timeSig[0]).
 * Wraps modulo arrangement.length.
 *
 * The Stage column starts after a 200px track-header gutter; the parent
 * provides a relative container, and we offset by that 200px in CSS.
 */
export function Playhead({
  playing,
  getElapsedSec,
}: {
  playing: boolean;
  getElapsedSec: () => number;
}) {
  const { tempo, timeSig } = useIRStore((s) => s.project.meta);
  const totalBars = useIRStore((s) => s.project.arrangement.length);
  const [bar, setBar] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset playhead to bar 0 when playback stops
      setBar(0);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }
    const beatsPerBar = timeSig[0];
    const secondsPerBar = (60 / tempo) * beatsPerBar;
    const tick = () => {
      const elapsed = getElapsedSec();
      const elapsedBars = elapsed / secondsPerBar;
      const wrapped = totalBars > 0 ? elapsedBars % totalBars : elapsedBars;
      setBar(wrapped);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, tempo, timeSig, totalBars, getElapsedSec]);

  const HEADER_PX = 200;
  const percent = totalBars > 0 ? (bar / totalBars) * 100 : 0;
  const beat = Math.floor((bar % 1) * timeSig[0]) + 1;
  const barLabel = Math.floor(bar) + 1;

  return (
    <div
      className="pointer-events-none absolute top-0 bottom-0 z-10"
      style={{
        left: `calc(${HEADER_PX}px + (100% - ${HEADER_PX}px) * ${percent / 100})`,
      }}
    >
      <div className="absolute -top-0.5 -translate-x-1/2 rounded-sm bg-accent px-1 py-0.5 text-[9px] font-semibold text-black">
        {barLabel}.{beat}
      </div>
      <div
        className="absolute top-3 bottom-0 w-px bg-accent"
        style={{ boxShadow: '0 0 6px rgba(255,174,0,0.6)' }}
      />
    </div>
  );
}
