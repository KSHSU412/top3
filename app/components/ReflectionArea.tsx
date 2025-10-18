'use client';

import { useEffect, useState } from 'react';
import { PeriodType } from '@/lib/types';
import { Textarea } from './ui/textarea';

interface ReflectionAreaProps {
  value: string;
  periodType: PeriodType;
  periodKey: string;
  onCommit: (periodType: PeriodType, periodKey: string, note: string) => Promise<void>;
}

const ReflectionArea = ({ value, periodType, periodKey, onCommit }: ReflectionAreaProps) => {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const commit = async () => {
    if (draft === value) {
      return;
    }
    await onCommit(periodType, periodKey, draft);
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      event.currentTarget.blur();
    }
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-2xl shadow-glass">
      <header className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-[0.35em] text-white/50">
          Reflection
        </h2>
        <span className="text-[11px] text-white/40">⌘⏎ to save</span>
      </header>
      <Textarea
        value={draft}
        onChange={(event) => setDraft(event.target.value.slice(0, 400))}
        onBlur={commit}
        onKeyDown={handleKeyDown}
        placeholder="Jot any insights about momentum, blockers, or wins. Autosaves on blur."
        aria-label="Reflection note"
        rows={4}
      />
    </section>
  );
};

export default ReflectionArea;
