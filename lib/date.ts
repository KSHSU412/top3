import { PeriodType } from './types';

export const PERIOD_META: Record<
  PeriodType,
  { label: string; hint: string; href: string }
> = {
  day: {
    label: 'Today',
    hint: 'Anchor the day around three meaningful moves.',
    href: '/'
  },
  week: {
    label: 'This Week',
    hint: 'Frame the sprint and tighten focus across seven days.',
    href: '/week'
  },
  month: {
    label: 'This Month',
    hint: 'Set the rhythm that keeps momentum compounding.',
    href: '/month'
  },
  quarter: {
    label: 'This Quarter',
    hint: 'Define the directional bets you refuse to drop.',
    href: '/quarter'
  }
};

export const PERIOD_NAV = (Object.keys(PERIOD_META) as PeriodType[]).map((type) => ({
  type,
  label: PERIOD_META[type].label,
  hint: PERIOD_META[type].hint,
  href: PERIOD_META[type].href
}));

export const PERIOD_TYPES: PeriodType[] = ['day', 'week', 'month', 'quarter'];

export const pad = (value: number) => String(value).padStart(2, '0');

const dayFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric'
});
const monthFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'long',
  year: 'numeric'
});
const shortFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric'
});
const yearFormatter = new Intl.DateTimeFormat(undefined, { year: 'numeric' });

export const getPeriodHeading = (periodType: PeriodType) => PERIOD_META[periodType].label;

export const getPeriodKey = (periodType: PeriodType, date = new Date()): string => {
  const target = new Date(date);
  switch (periodType) {
    case 'day': {
      const year = target.getFullYear();
      const month = pad(target.getMonth() + 1);
      const day = pad(target.getDate());
      return `${year}-${month}-${day}`;
    }
    case 'week': {
      const { week, isoYear } = isoWeekParts(target);
      return `${isoYear}-W${String(week).padStart(2, '0')}`;
    }
    case 'month': {
      const year = target.getFullYear();
      const month = pad(target.getMonth() + 1);
      return `${year}-${month}`;
    }
    case 'quarter': {
      const year = target.getFullYear();
      const quarter = Math.floor(target.getMonth() / 3) + 1;
      return `${year}-Q${quarter}`;
    }
    default:
      return '';
  }
};

export const getPeriodRangeLabel = (periodType: PeriodType, periodKey: string): string => {
  switch (periodType) {
    case 'day': {
      const date = parseDateKey(periodKey);
      return dayFormatter.format(date);
    }
    case 'week': {
      const { start, end } = weekRangeFromKey(periodKey);
      return `${shortFormatter.format(start)} – ${shortFormatter.format(end)}, ${yearFormatter.format(
        end
      )}`;
    }
    case 'month': {
      const date = parseMonthKey(periodKey);
      return monthFormatter.format(date);
    }
    case 'quarter': {
      const { year, quarter } = parseQuarterKey(periodKey);
      const startMonth = (quarter - 1) * 3;
      const start = new Date(year, startMonth, 1);
      const end = new Date(year, startMonth + 3, 0);
      return `Q${quarter} ${year} · ${shortFormatter.format(start)} – ${shortFormatter.format(end)}`;
    }
    default:
      return '';
  }
};

const parseDateKey = (key: string) => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const parseMonthKey = (key: string) => {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1);
};

const parseQuarterKey = (key: string) => {
  const [yearPart, quarterPart] = key.split('-Q');
  return { year: Number(yearPart), quarter: Number(quarterPart) };
};

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const getRecentDayKeys = (days: number, anchor = new Date()): string[] => {
  const boundedDays = Math.max(1, Math.floor(days));
  const start = new Date(anchor);
  start.setHours(0, 0, 0, 0);
  const keys: string[] = [];

  for (let offset = boundedDays - 1; offset >= 0; offset -= 1) {
    const date = new Date(start);
    date.setDate(start.getDate() - offset);
    keys.push(getPeriodKey('day', date));
  }

  return keys;
};

const isoWeekParts = (date: Date) => {
  const tmp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const diff = (tmp.getTime() - yearStart.getTime()) / 86_400_000;
  const week = Math.ceil((diff + 1) / 7);
  return { week, isoYear: tmp.getUTCFullYear() };
};

const weekRangeFromKey = (key: string): { start: Date; end: Date } => {
  const match = key.match(/^(\d{4})-W(\d{2})$/);
  if (!match) {
    const now = new Date();
    const { start, end } = weekRangeFromDate(now);
    return { start, end };
  }
  const [, yearStr, weekStr] = match;
  const year = Number(yearStr);
  const week = Number(weekStr);
  const simple = new Date(Date.UTC(year, 0, 1 + (week - 1) * 7));
  const day = simple.getUTCDay();
  const isoStart = simple;
  if (day <= 4) {
    isoStart.setUTCDate(simple.getUTCDate() - (day || 7) + 1);
  } else {
    isoStart.setUTCDate(simple.getUTCDate() + (8 - day));
  }
  const start = new Date(isoStart.getUTCFullYear(), isoStart.getUTCMonth(), isoStart.getUTCDate());
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { start, end };
};

const weekRangeFromDate = (date: Date): { start: Date; end: Date } => {
  const { week, isoYear } = isoWeekParts(date);
  return weekRangeFromKey(`${isoYear}-W${String(week).padStart(2, '0')}`);
};
