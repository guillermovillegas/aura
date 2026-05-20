import { useEffect, useMemo, useState } from 'react';
import { pickTips, type Tip } from '@/lib/tips';

const ROTATE_MS = 5000;

export function BootSplash() {
  const tips = useMemo<Tip[]>(() => pickTips(8), []);
  const [idx, setIdx] = useState(0);
  const [fade, setFade] = useState<'in' | 'out'>('in');

  useEffect(() => {
    if (tips.length <= 1) return;
    const id = setInterval(() => {
      setFade('out');
      const swap = setTimeout(() => {
        setIdx((i) => (i + 1) % tips.length);
        setFade('in');
      }, 220);
      return () => clearTimeout(swap);
    }, ROTATE_MS);
    return () => clearInterval(id);
  }, [tips.length]);

  const tip = tips[idx];

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-bg-0 text-text-1 select-none">
      <div className="flex flex-col items-center mb-12">
        <div className="text-5xl font-bold tracking-wide bg-gradient-to-br from-accent to-accent-warm bg-clip-text text-transparent leading-none">
          AURA
        </div>
        <div className="text-xs text-text-3 mt-2 tracking-wider uppercase">
          Ableton Companion
        </div>
      </div>

      <div className="w-[440px] max-w-[80%] min-h-[140px] flex items-center">
        {tip ? (
          <div
            className={`w-full bg-bg-1 border border-line rounded-lg p-5 transition-opacity duration-200 ${
              fade === 'in' ? 'opacity-100' : 'opacity-0'
            }`}
            aria-live="polite"
          >
            <div className="text-2xs uppercase tracking-wider text-text-4 mb-2">
              {tip.category.replace(/-/g, ' ')}
            </div>
            <div className="text-sm font-medium text-text-1 mb-1.5">{tip.title}</div>
            <div className="text-xs text-text-3 leading-relaxed">{tip.hint}</div>
          </div>
        ) : (
          <div className="w-full text-center text-xs text-text-4">Loading…</div>
        )}
      </div>

      <div className="mt-10 flex gap-1.5" aria-hidden>
        <span
          className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"
          style={{ animationDelay: '0ms' }}
        />
        <span
          className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"
          style={{ animationDelay: '180ms' }}
        />
        <span
          className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"
          style={{ animationDelay: '360ms' }}
        />
      </div>
    </div>
  );
}
