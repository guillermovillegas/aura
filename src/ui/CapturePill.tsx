import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { createRecorder } from '@/audio/recorder';
import { processCapture } from '@/audio/capture-flow';

export function CapturePill({
  onCaptureSummary,
}: {
  onCaptureSummary?: (summary: string) => void;
}) {
  const [armed, setArmed] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const recRef = useRef(createRecorder());
  const startRef = useRef<number>(0);

  useEffect(() => {
    if (!armed) return;
    startRef.current = performance.now();
    const id = setInterval(() => setElapsed((performance.now() - startRef.current) / 1000), 100);
    return () => clearInterval(id);
  }, [armed]);

  async function toggle() {
    if (!armed) {
      try {
        await recRef.current.arm();
        setArmed(true);
      } catch (e) {
        onCaptureSummary?.(`Mic arm failed: ${e instanceof Error ? e.message : String(e)}`);
      }
    } else {
      setArmed(false);
      const blob = await recRef.current.stop();
      if (blob) {
        try {
          const r = await processCapture(blob);
          onCaptureSummary?.(r.summary);
        } catch (e) {
          onCaptureSummary?.(`Capture failed: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
    }
  }

  return (
    <div
      className={cn(
        'flex items-center gap-2.5 bg-bg-3 border border-line-strong rounded-xl px-2.5 py-2',
      )}
    >
      <motion.button
        onClick={toggle}
        animate={armed ? { scale: [1, 1.04, 1] } : { scale: 1 }}
        transition={armed ? { duration: 1.4, repeat: Infinity } : { duration: 0.1 }}
        className={cn(
          'w-9 h-9 rounded-full flex items-center justify-center text-white',
          armed ? 'bg-accent-warm shadow-[0_0_0_4px_rgba(255,94,122,0.15)]' : 'bg-[#c5304d]',
        )}
        aria-label={armed ? 'Stop recording' : 'Arm microphone'}
      >
        <span className="text-sm">●</span>
      </motion.button>
      <div className="flex-1 h-6 flex items-center gap-px">
        {Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            className="w-0.5 bg-accent-warm rounded-sm"
            style={{
              height: `${4 + Math.abs(Math.sin((i + elapsed * 4) * 0.5)) * 14}px`,
              opacity: armed ? 1 : 0.25,
            }}
          />
        ))}
      </div>
      <div className="text-2xs text-text-3 min-w-[64px] text-right">
        {armed ? (
          <>
            <b className="block text-accent text-xs font-semibold">● REC</b>
            {elapsed.toFixed(1)}s
          </>
        ) : (
          'idle'
        )}
      </div>
    </div>
  );
}
