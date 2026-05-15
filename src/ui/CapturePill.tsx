import { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export function CapturePill() {
  const [armed, setArmed] = useState(false);

  return (
    <div className={cn('flex items-center gap-2.5 bg-bg-3 border border-line-strong rounded-xl px-2.5 py-2')}>
      <motion.button
        onClick={() => setArmed((v) => !v)}
        animate={armed ? { scale: [1, 1.04, 1] } : { scale: 1 }}
        transition={armed ? { duration: 1.4, repeat: Infinity } : { duration: 0.1 }}
        className={cn('w-9 h-9 rounded-full flex items-center justify-center text-white', armed ? 'bg-accent-warm shadow-[0_0_0_4px_rgba(255,94,122,0.15)]' : 'bg-[#c5304d]')}
        aria-label={armed ? 'Stop recording' : 'Arm microphone'}
      >
        <span className="text-sm">●</span>
      </motion.button>
      <div className="flex-1 h-6 flex items-center gap-px">
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} className="w-0.5 bg-accent-warm rounded-sm" style={{ height: `${4 + Math.abs(Math.sin(i * 0.5)) * 14}px`, opacity: armed ? 1 : 0.25 }} />
        ))}
      </div>
      <div className="text-2xs text-text-3 min-w-[64px] text-right">
        {armed ? <><b className="block text-accent text-xs font-semibold">● REC</b>0:00</> : 'idle'}
      </div>
    </div>
  );
}
