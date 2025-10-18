'use client';

import Link from 'next/link';
import { CompletionTile } from '@/app/components/review/CompletionTile';
import { ReflectionBlock } from '@/app/components/review/ReflectionBlock';
import { StreakCard } from '@/app/components/review/StreakCard';
import { Timeline30 } from '@/app/components/review/Timeline30';
import { Button } from '@/app/components/ui/button';
import { PERIOD_META } from '@/lib/date';

const TILE_TYPES = ['day', 'week', 'month', 'quarter'] as const;

export default function ReviewPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-8 px-6 py-12 sm:px-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-white/60">Review</p>
          <h1 className="mt-2 text-4xl font-semibold text-white">Period recap</h1>
          <p className="text-sm text-white/60">
            Reflect on what shipped and how momentum is trending across your horizons.
          </p>
        </div>
        <Button asChild size="sm" variant="ghost" aria-label="Back to Today view">
          <Link href="/">← Back to Today</Link>
        </Button>
      </header>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4" aria-label="Current completion">
        {TILE_TYPES.map((type) => (
          <CompletionTile key={type} label={PERIOD_META[type].label} type={type} />
        ))}
      </section>

      <StreakCard />

      <Timeline30 />

      <section
        className="grid grid-cols-1 gap-4 lg:grid-cols-3"
        aria-label="Reflection editors"
      >
        <ReflectionBlock type="week" />
        <ReflectionBlock type="month" />
        <ReflectionBlock type="quarter" />
      </section>
    </main>
  );
}
