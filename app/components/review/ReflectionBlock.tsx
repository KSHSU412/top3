'use client';

import { useEffect, useMemo, useState } from 'react';
import { getDb } from '@/lib/db';
import { getPeriodKey } from '@/lib/date';
import type { PeriodType } from '@/lib/types';

type ReflectionPeriod = Extract<PeriodType, 'week' | 'month' | 'quarter'>;

export const ReflectionBlock = ({ type }: { type: ReflectionPeriod }) => {
  const db = useMemo(() => typeof window !== 'undefined' ? getDb() : null, []);
  const [key, setKey] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!db) return;
    
    let mounted = true;
    const hydrate = async () => {
      const periodKey = getPeriodKey(type, new Date());
      const id = `${type}-${periodKey}`;
      const row = await db.reflections.get(id);
      if (!mounted) {
        return;
      }
      setKey(periodKey);
      setNote(row?.note ?? '');
    };
    void hydrate();
    return () => {
      mounted = false;
    };
  }, [db, type]);

  const save = async () => {
    if (!key || !db) {
      return;
    }
    const id = `${type}-${key}`;
    await db.reflections.put({
      id,
      periodType: type,
      periodKey: key,
      note,
      updatedAt: Date.now()
    });
  };

  const heading = `${type[0].toUpperCase()}${type.slice(1)} reflection`;

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.08] p-5 shadow-glass backdrop-blur-xl">
      <header className="mb-2 text-sm font-medium uppercase tracking-[0.3em] text-white/60">
        {heading}
      </header>
      <textarea
        value={note}
        onChange={(event) => setNote(event.target.value)}
        onBlur={save}
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
            event.preventDefault();
            void save();
          }
        }}
        className="w-full min-h-[120px] rounded-2xl bg-white/5 p-3 text-sm text-white outline-none ring-0 transition focus:bg-white/10 focus:ring-2 focus:ring-white/20"
        placeholder={`What made this ${type} meaningful? What will you keep or change? (⌘⏎ to save)`}
        aria-label={`${heading} editor`}
      />
      <p className="mt-2 text-xs text-white/50">Autosaves on blur · ⌘⏎ to save</p>
    </section>
  );
};
