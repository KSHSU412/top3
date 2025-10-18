'use client';

import { useEffect, useState } from 'react';
import { completionFor } from '@/lib/stats';
import type { PeriodType } from '@/lib/types';

interface CompletionTileProps {
  label: string;
  type: PeriodType;
}

export const CompletionTile = ({ label, type }: CompletionTileProps) => {
  const [count, setCount] = useState(0);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let mounted = true;
    completionFor(type).then(({ pct: nextPct, done }) => {
      if (!mounted) {
        return;
      }
      setPct(nextPct);
      setCount(done);
    });
    return () => {
      mounted = false;
    };
  }, [type]);

  return (
    <article
      className="rounded-2xl border border-white/10 bg-white/[0.08] p-4 text-white shadow-glass backdrop-blur-xl"
      aria-label={`${label} completion status`}
    >
      <h2 className="text-sm font-medium uppercase tracking-[0.3em] text-white/60">{label}</h2>
      <p className="mt-2 text-3xl font-semibold">{count}/3</p>
      <div
        className="mt-4 h-2 w-full rounded-full bg-white/10"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label={`${label} completion percentage`}
      >
        <div className="h-2 rounded-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-xs text-white/60">Momentum {pct}%</p>
    </article>
  );
};
