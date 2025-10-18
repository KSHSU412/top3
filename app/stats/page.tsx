'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { BackupControls } from '../components/BackupControls';
import { Button } from '../components/ui/button';
import { PERIOD_META, getPeriodKey, getRecentDayKeys } from '@/lib/date';
import { getDb } from '@/lib/db';
import type { PeriodType } from '@/lib/types';

const TILE_ORDER: PeriodType[] = ['day', 'week', 'month', 'quarter'];

interface CompletionTileProps {
  periodType: PeriodType;
  label: string;
  db: ReturnType<typeof getDb> | null;
}

const CompletionTile = ({ periodType, label, db }: CompletionTileProps) => {
  const [count, setCount] = useState(0);
  const [percentage, setPercentage] = useState(0);

  useEffect(() => {
    if (!db) return;
    
    const update = async () => {
      const key = getPeriodKey(periodType, new Date());
      const items = await db.items
        .where('[periodType+periodKey]')
        .equals([periodType, key])
        .toArray();
      const done = items.filter((item) => item.completed).length;
      setCount(done);
      setPercentage(Math.round((done / 3) * 100));
    };

    void update();
    window.addEventListener('focus', update);
    return () => window.removeEventListener('focus', update);
  }, [db, periodType]);

  return (
    <article
      className="rounded-2xl border border-white/10 bg-white/[0.08] p-4 text-white shadow-glass backdrop-blur-xl"
      aria-label={`${label} completion status`}
    >
      <h2 className="text-sm font-medium uppercase tracking-[0.3em] text-white/60">{label}</h2>
      <p className="mt-2 text-3xl font-semibold">{count}/3</p>
      <div className="mt-4 h-2 w-full rounded-full bg-white/10" aria-hidden>
        <div
          className="h-2 rounded-full bg-accent"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-white/60">Momentum {percentage}%</p>
    </article>
  );
};

const StreakRow = ({ db }: { db: ReturnType<typeof getDb> | null }) => {
  const [streak, setStreak] = useState(0);
  const [cells, setCells] = useState<boolean[]>([]);

  useEffect(() => {
    if (!db) return;
    
    const evaluate = async () => {
      const keys = getRecentDayKeys(14);
      const results = await Promise.all(
        keys.map(async (key) => {
          const tuple: [PeriodType, string] = ['day', key];
          const items = await db.items
            .where('[periodType+periodKey]')
            .equals(tuple)
            .toArray();
          if (items.length !== 3) {
            return false;
          }
          return items.every((item) => item.completed);
        })
      );

      setCells(results);

      let currentStreak = 0;
      for (let index = results.length - 1; index >= 0; index -= 1) {
        if (results[index]) {
          currentStreak += 1;
        } else {
          break;
        }
      }
      setStreak(currentStreak);
    };

    void evaluate();
    window.addEventListener('focus', evaluate);
    return () => window.removeEventListener('focus', evaluate);
  }, [db]);

  return (
    <section
      className="rounded-2xl border border-white/10 bg-white/[0.08] p-5 text-white shadow-glass backdrop-blur-xl"
      aria-label="Daily perfect streak"
    >
      <header className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm font-medium uppercase tracking-[0.3em] text-white/60">
          Daily perfect streak
        </div>
        <div className="text-xl font-semibold">{streak} day{streak === 1 ? '' : 's'}</div>
      </header>
      <div className="mt-4 grid grid-cols-14 gap-1" role="list" aria-label="Last 14 days">
        {cells.map((complete, index) => (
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

function StatsPageContent() {
  const db = useMemo(() => typeof window !== 'undefined' ? getDb() : null, []);

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-8 px-6 py-12 sm:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-white/60">
            Performance
          </p>
          <h1 className="mt-2 text-4xl font-semibold text-white">Momentum stats</h1>
        </div>
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <BackupControls />
          <Button asChild size="sm" variant="ghost" aria-label="Back to Today view">
            <Link href="/">← Back to Today</Link>
          </Button>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2" aria-label="Current completion">
        {TILE_ORDER.map((type) => (
          <CompletionTile key={type} periodType={type} label={PERIOD_META[type].label} db={db} />
        ))}
      </section>

      <StreakRow db={db} />
    </main>
  );
}

export default function StatsPage() {
  return <StatsPageContent />;
}
