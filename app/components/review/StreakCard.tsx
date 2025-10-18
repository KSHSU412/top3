'use client';

import { useEffect, useState } from 'react';
import { longestPerfectStreak } from '@/lib/stats';

const DEFAULT_DAYS = 30;

export const StreakCard = () => {
  const [tail, setTail] = useState(0);
  const [best, setBest] = useState(0);
  const [flags, setFlags] = useState<boolean[]>([]);

  useEffect(() => {
    let mounted = true;
    longestPerfectStreak(DEFAULT_DAYS).then(({ tail: nextTail, best: nextBest, flags: nextFlags }) => {
      if (!mounted) {
        return;
      }
      setTail(nextTail);
      setBest(nextBest);
      setFlags(nextFlags);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section
      className="rounded-2xl border border-white/10 bg-white/[0.08] p-5 text-white shadow-glass backdrop-blur-xl"
      aria-label="Daily perfect streak summary"
    >
      <header className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-medium uppercase tracking-[0.3em] text-white/60">
          Daily perfect streak
        </h2>
        <p className="text-sm text-white/70">
          Best:{' '}
          <span className="font-semibold text-white">
            {best}
          </span>{' '}
          · Current:{' '}
          <span className="font-semibold text-white">
            {tail}
          </span>
        </p>
      </header>
      <div className="mt-4 grid grid-cols-30 gap-1" role="list" aria-label="Last 30 days status">
        {flags.map((complete, index) => (
          <div
            key={`${index}-${complete}`}
            role="listitem"
            className="h-3 rounded-full bg-accent transition-opacity"
            style={{ opacity: complete ? 1 : 0.25 }}
            aria-label={`Day ${index + 1} ${complete ? 'complete' : 'incomplete'}`}
          />
        ))}
      </div>
    </section>
  );
};
