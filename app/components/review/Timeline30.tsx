'use client';

import { useEffect, useState } from 'react';
import { recentTimeline } from '@/lib/stats';
import type { Top3ItemRecord } from '@/lib/types';

interface TimelineRow {
  key: string;
  done: number;
  items: Top3ItemRecord[];
}

export const Timeline30 = () => {
  const [rows, setRows] = useState<TimelineRow[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    recentTimeline(30).then((data) => {
      if (mounted) {
        setRows(data as TimelineRow[]);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const toggleRow = (key: string) => {
    setExpanded((current) => (current === key ? null : key));
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.08] p-5 shadow-glass backdrop-blur-xl">
      <header className="mb-3 text-sm font-medium uppercase tracking-[0.3em] text-white/60">
        Last 30 days
      </header>
      <div className="max-h-[60vh] overflow-auto pr-1">
        {rows.map((row) => {
          const isExpanded = expanded === row.key;
          const sortedItems = [...row.items].sort((a, b) => a.order - b.order);
          return (
            <article
              key={row.key}
              className="border-t border-white/10 py-2 first:border-t-0"
              aria-labelledby={`timeline-${row.key}`}
            >
              <button
                id={`timeline-${row.key}`}
                type="button"
                className="flex w-full items-center justify-between text-left text-sm text-white/80"
                onClick={() => toggleRow(row.key)}
                aria-expanded={isExpanded}
              >
                <span>{row.key}</span>
                <span className="font-medium text-white">{row.done}/3</span>
              </button>
              {isExpanded && (
                <ul className="mt-3 space-y-2" role="list">
                  {sortedItems.map((item) => (
                    <li
                      key={item.id}
                      role="listitem"
                      className="flex items-center gap-3 text-sm text-white/80"
                    >
                      <span
                        className={`inline-block h-2.5 w-2.5 rounded-full ${
                          item.completed ? 'opacity-100' : 'opacity-30'
                        }`}
                        style={{ background: 'currentColor' }}
                        aria-hidden="true"
                      />
                      <span className={item.completed ? 'opacity-80 line-through' : 'opacity-90'}>
                        {item.title || `Slot ${item.order + 1}`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
