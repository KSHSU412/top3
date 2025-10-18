import { getDb } from './db';
import { getPeriodKey, getRecentDayKeys } from './date';
import type { PeriodType } from './types';

const TRIPLET_SIZE = 3;

export const completionFor = async (type: PeriodType, date = new Date()) => {
  if (typeof window === 'undefined') {
    return { key: '', done: 0, pct: 0 };
  }
  
  const db = getDb();
  const key = getPeriodKey(type, date);
  const items = await db.items
    .where('[periodType+periodKey]')
    .equals([type, key])
    .toArray();
  const done = items.filter((item) => item.completed).length;
  const pct = Math.round((done / TRIPLET_SIZE) * 100);
  return { key, done, pct };
};

export const longestPerfectStreak = async (days = 90) => {
  if (typeof window === 'undefined') {
    return { best: 0, tail: 0, flags: [] };
  }
  
  const db = getDb();
  const keys = getRecentDayKeys(days);
  const flags = await Promise.all(
    keys.map(async (key) => {
      const items = await db.items
        .where('[periodType+periodKey]')
        .equals(['day', key])
        .toArray();
      return items.filter((item) => item.completed).length === TRIPLET_SIZE;
    })
  );

  let best = 0;
  let current = 0;
  for (const isPerfect of flags) {
    current = isPerfect ? current + 1 : 0;
    if (current > best) {
      best = current;
    }
  }

  let tail = 0;
  for (let index = flags.length - 1; index >= 0 && flags[index]; index -= 1) {
    tail += 1;
  }

  return { best, tail, flags };
};

export const recentTimeline = async (days = 30) => {
  if (typeof window === 'undefined') {
    return [];
  }
  
  const db = getDb();
  const keys = getRecentDayKeys(days);
  const rows = await Promise.all(
    keys.map(async (key) => {
      const items = await db.items
        .where('[periodType+periodKey]')
        .equals(['day', key])
        .toArray();
      const done = items.filter((item) => item.completed).length;
      return { key, done, items };
    })
  );
  return rows;
};
