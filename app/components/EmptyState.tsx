'use client';

import { PeriodType } from '@/lib/types';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  periodType: PeriodType;
  periodKey: string;
  className?: string;
  hint: string;
}

const periodFriendly: Record<PeriodType, string> = {
  day: 'today',
  week: 'this week',
  month: 'this month',
  quarter: 'this quarter'
};

const EmptyState = ({ periodType, className, hint }: EmptyStateProps) => {
  return (
    <div
      className={cn(
        'rounded-3xl border border-white/10 bg-white/[0.05] p-6 text-sm text-white/65 shadow-inner',
        className
      )}
      role="status"
      aria-live="polite"
    >
      <p className="font-medium text-white/80">
        Nothing captured for {periodFriendly[periodType]} yet.
      </p>
      <p className="mt-2 text-white/55">{hint}</p>
    </div>
  );
};

export default EmptyState;
