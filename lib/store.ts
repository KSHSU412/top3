'use client';

import { create } from 'zustand';
import { getDb } from './db';
import type { PeriodType, ReflectionRecord, Top3ItemRecord } from './types';
import { PERIOD_TYPES, getPeriodKey } from './date';

type PeriodId = `${PeriodType}:${string}`;

const TRIPLET_SIZE = 3;
const ROLLOVER_CHECK_INTERVAL_MS = 60_000;
let hasStartedRolloverWatcher = false;

const generateId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
};

interface PeriodState {
  periodType: PeriodType;
  periodKey: string;
  items: Top3ItemRecord[];
  reflection: string;
  isLoading: boolean;
}

interface Top3StoreState {
  periods: Record<PeriodId, PeriodState>;
  activePeriod?: PeriodId;
  setActivePeriod: (periodType: PeriodType, periodKey: string) => Promise<void>;
  ensurePeriod: (periodType: PeriodType, periodKey: string) => Promise<PeriodState>;
  setItemTitle: (id: string, title: string) => Promise<void>;
  toggleItemCompleted: (id: string) => Promise<void>;
  setReflectionNote: (periodType: PeriodType, periodKey: string, note: string) => Promise<void>;
  refreshPeriod: (periodType: PeriodType, periodKey: string) => Promise<void>;
}

export const makePeriodId = (periodType: PeriodType, periodKey: string): PeriodId =>
  `${periodType}:${periodKey}`;

const applyItemUpdate = (
  periods: Record<PeriodId, PeriodState>,
  itemId: string,
  updater: (item: Top3ItemRecord) => Top3ItemRecord
) => {
  const next: Record<PeriodId, PeriodState> = { ...periods };
  for (const [key, period] of Object.entries(next)) {
    const index = period.items.findIndex((item) => item.id === itemId);
    if (index !== -1) {
      const items = period.items.slice();
      items[index] = updater(items[index]);
      next[key as PeriodId] = { ...period, items };
      break;
    }
  }
  return next;
};

const fetchPeriodSnapshot = async (periodType: PeriodType, periodKey: string) => {
  const db = getDb();
  await ensureTriplet(db, periodType, periodKey);
  const items = await db.items
    .where('[periodType+periodKey]')
    .equals([periodType, periodKey])
    .sortBy('order');

  const reflection =
    (await db.reflections.get(`${periodType}-${periodKey}`))?.note.trim() ?? '';

  return { items, reflection };
};

const ensureTriplet = async (
  db: ReturnType<typeof getDb>,
  periodType: PeriodType,
  periodKey: string
) => {
  await db.transaction('rw', db.items, async () => {
    const snapshot = await db.items
      .where('[periodType+periodKey]')
      .equals([periodType, periodKey])
      .sortBy('order');

    const now = Date.now();
    const normalized = snapshot.slice(0, TRIPLET_SIZE);

    if (snapshot.length > TRIPLET_SIZE) {
      const extras = snapshot.slice(TRIPLET_SIZE);
      await db.items.bulkDelete(extras.map((item) => item.id));
    }

    await Promise.all(
      normalized.map((item, index) => {
        if (item.order === index) {
          return undefined;
        }
        item.order = index;
        return db.items.update(item.id, { order: index, updatedAt: now });
      })
    );

    for (let order = normalized.length; order < TRIPLET_SIZE; order += 1) {
      await db.items.add({
        id: generateId(),
        periodType,
        periodKey,
        order,
        title: '',
        completed: false,
        createdAt: now,
        updatedAt: now
      });
    }
  });
};

const startRolloverWatcher = () => {
  if (hasStartedRolloverWatcher || typeof window === 'undefined') {
    return;
  }
  hasStartedRolloverWatcher = true;

  const tick = () => {
    const now = new Date();
    const store = useTop3Store.getState();
    PERIOD_TYPES.forEach((type) => {
      const key = getPeriodKey(type, now);
      store.ensurePeriod(type, key).catch((error) => {
        console.error('Failed to ensure period during rollover', type, error);
      });
    });
  };

  window.setInterval(tick, ROLLOVER_CHECK_INTERVAL_MS);
  const handleVisibility = () => {
    if (!document.hidden) {
      tick();
    }
  };
  window.addEventListener('visibilitychange', handleVisibility);
  tick();
};

export const useTop3Store = create<Top3StoreState>((set, get) => ({
  periods: {},
  activePeriod: undefined,

  setActivePeriod: async (periodType, periodKey) => {
    const period = await get().ensurePeriod(periodType, periodKey);
    set({ activePeriod: makePeriodId(periodType, period.periodKey) });
  },

  ensurePeriod: async (periodType, periodKey) => {
    const id = makePeriodId(periodType, periodKey);
    const current = get().periods[id];
    if (current && !current.isLoading) {
      return current;
    }

    set((state) => ({
      periods: {
        ...state.periods,
        [id]: current
          ? { ...current, isLoading: true }
          : { periodType, periodKey, items: [], reflection: '', isLoading: true }
      }
    }));

    const snapshot = await fetchPeriodSnapshot(periodType, periodKey);
    const updated: PeriodState = {
      periodType,
      periodKey,
      items: snapshot.items.sort((a, b) => a.order - b.order),
      reflection: snapshot.reflection,
      isLoading: false
    };

    set((state) => ({
      periods: { ...state.periods, [id]: updated }
    }));

    return updated;
  },

  setItemTitle: async (id, rawTitle) => {
    const title = rawTitle.trim();
    if (!title) {
      return;
    }
    const db = getDb();
    const now = Date.now();
    await db.items.update(id, { title, updatedAt: now });
    set((state) => ({
      periods: applyItemUpdate(state.periods, id, (item) => ({
        ...item,
        title,
        updatedAt: now
      }))
    }));
  },

  toggleItemCompleted: async (id) => {
    const db = getDb();
    const item = await db.items.get(id);
    if (!item) {
      return;
    }
    const nextCompleted = !item.completed;
    const now = Date.now();
    await db.items.update(id, { completed: nextCompleted, updatedAt: now });
    set((state) => ({
      periods: applyItemUpdate(state.periods, id, (existing) => ({
        ...existing,
        completed: nextCompleted,
        updatedAt: now
      }))
    }));
  },

  setReflectionNote: async (periodType, periodKey, note) => {
    const db = getDb();
    const id = `${periodType}-${periodKey}`;
    const payload: ReflectionRecord = {
      id,
      periodType,
      periodKey,
      note: note.trim(),
      updatedAt: Date.now()
    };
    await db.reflections.put(payload);
    const periodId = makePeriodId(periodType, periodKey);
    set((state) => {
      const period = state.periods[periodId];
      if (!period) {
        return state;
      }
      return {
        periods: {
          ...state.periods,
          [periodId]: {
            ...period,
            reflection: payload.note
          }
        }
      };
    });
  },

  refreshPeriod: async (periodType, periodKey) => {
    await get().ensurePeriod(periodType, periodKey);
  }
}));

if (typeof window !== 'undefined') {
  const hydrate = async () => {
    const now = new Date();
    for (const type of PERIOD_TYPES) {
      const key = getPeriodKey(type, now);
      try {
        await useTop3Store.getState().ensurePeriod(type, key);
      } catch (error) {
        console.error('Failed to hydrate period', type, error);
      }
    }
  };
  void hydrate().finally(() => {
    startRolloverWatcher();
  });
}
