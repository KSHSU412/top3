'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { calculateMomentum } from '@/lib/scoring';
import {
  getPeriodHeading,
  getPeriodKey,
  getPeriodRangeLabel,
  PERIOD_META
} from '@/lib/date';
import { makePeriodId, useTop3Store } from '@/lib/store';
import { PeriodType } from '@/lib/types';
import { BackupControls } from './BackupControls';
import { TopbarReviewLink } from './TopbarReviewLink';
import MomentumRing from './MomentumRing';
import PeriodSwitcher from './PeriodSwitcher';
import Top3List from './Top3List';
import EmptyState from './EmptyState';
import ReflectionArea from './ReflectionArea';
import { Button } from './ui/button';

const REFRESH_INTERVAL_MS = 60_000;

interface PeriodViewProps {
  periodType: PeriodType;
}

const PeriodView = ({ periodType }: PeriodViewProps) => {
  const [periodKey, setPeriodKey] = useState(() => getPeriodKey(periodType, new Date()));
  const periodId = useMemo(() => makePeriodId(periodType, periodKey), [periodType, periodKey]);
  const setActivePeriod = useTop3Store((state) => state.setActivePeriod);
  const setItemTitle = useTop3Store((state) => state.setItemTitle);
  const toggleItemCompleted = useTop3Store((state) => state.toggleItemCompleted);
  const setReflectionNote = useTop3Store((state) => state.setReflectionNote);

  const items = useTop3Store((state) => state.periods[periodId]?.items ?? []);
  const isLoading = useTop3Store(
    (state) => state.periods[periodId]?.isLoading ?? !state.periods[periodId]
  );
  const reflection = useTop3Store((state) => state.periods[periodId]?.reflection ?? '');

  const completedCount = items.filter((item) => item.completed).length;
  const momentum = calculateMomentum(items);

  useEffect(() => {
    void setActivePeriod(periodType, periodKey);
  }, [periodKey, periodType, setActivePeriod]);

  useEffect(() => {
    const sync = () => {
      const nextKey = getPeriodKey(periodType, new Date());
      setPeriodKey((current) => (current === nextKey ? current : nextKey));
    };
    sync();
    const ticker = window.setInterval(sync, REFRESH_INTERVAL_MS);
    return () => window.clearInterval(ticker);
  }, [periodType]);

  useEffect(() => {
    setPeriodKey(getPeriodKey(periodType, new Date()));
  }, [periodType]);

  const heading = getPeriodHeading(periodType);
  const rangeLabel = getPeriodRangeLabel(periodType, periodKey);
  const shouldShowEmpty =
    !isLoading && items.length > 0 && items.every((item) => item.title.trim().length === 0);

  return (
    <motion.section
      className="relative mx-auto flex w-full max-w-4xl flex-col gap-12 px-6 py-12 sm:px-8 sm:py-16"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
    >
      <header className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-3 text-left">
          <span className="text-sm font-semibold uppercase tracking-[0.35em] text-white/60">
            {heading}
          </span>
          <h1 className="text-4xl font-semibold text-white drop-shadow-sm md:text-5xl">
            Your Top 3
          </h1>
          <p className="text-sm text-white/60">{rangeLabel}</p>
        </div>
        <div className="flex flex-col items-start gap-3 md:items-end">
          <MomentumRing completed={completedCount} momentum={momentum} />
          <BackupControls />
          <div className="flex flex-wrap gap-2">
            <Button
              asChild
              size="sm"
              variant="ghost"
              className="self-stretch"
              aria-label="Open performance view"
            >
              <Link href="/stats">Performance →</Link>
            </Button>
            <TopbarReviewLink />
          </div>
        </div>
      </header>

      <PeriodSwitcher activeType={periodType} />

      <Top3List
        periodType={periodType}
        periodKey={periodKey}
        items={items}
        loading={isLoading}
        onCommitTitle={setItemTitle}
        onToggleComplete={toggleItemCompleted}
      />

      {shouldShowEmpty && (
        <EmptyState
          className="mt-2"
          periodType={periodType}
          periodKey={periodKey}
          hint={PERIOD_META[periodType].hint}
        />
      )}

      <ReflectionArea
        value={reflection}
        periodType={periodType}
        periodKey={periodKey}
        onCommit={setReflectionNote}
      />
    </motion.section>
  );
};

export default PeriodView;
