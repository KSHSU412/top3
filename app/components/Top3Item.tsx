'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Top3ItemRecord } from '@/lib/types';
import { Input } from './ui/input';

interface Top3ItemProps {
  item: Top3ItemRecord;
  onToggleComplete: (id: string) => Promise<void>;
  onCommitTitle: (id: string, title: string) => Promise<void>;
  registerInputRef: (id: string, node: HTMLInputElement | null) => void;
}

const checkPath = 'M4.5 12l4 4 9-9';

const Top3Item = ({ item, onToggleComplete, onCommitTitle, registerInputRef }: Top3ItemProps) => {
  const [draft, setDraft] = useState(item.title);

  useEffect(() => {
    setDraft(item.title);
  }, [item.title]);

  const attachInputRef = useCallback(
    (node: HTMLInputElement | null) => {
      registerInputRef(item.id, node);
    },
    [item.id, registerInputRef]
  );

  const handleToggle = () => {
    void onToggleComplete(item.id);
  };

  const handleCommit = async () => {
    const trimmed = draft.trim();
    if (trimmed.length === 0) {
      if (item.title.length === 0) {
        setDraft('');
      } else {
        setDraft(item.title);
      }
      return;
    }
    if (trimmed === item.title) {
      return;
    }
    await onCommitTitle(item.id, trimmed);
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (event) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      void onToggleComplete(item.id);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      event.currentTarget.blur();
    }
  };

  return (
    <motion.li
      layout
      className={cn(
        'group relative flex items-center justify-between gap-4 rounded-3xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-2xl transition hover:border-accent/30 hover:bg-white/[0.12]',
        item.completed && 'border-accent/40 bg-accent/10'
      )}
    >
      <motion.button
        type="button"
        onClick={handleToggle}
        aria-pressed={item.completed}
        aria-label={item.completed ? 'Mark item as not complete' : 'Mark item complete'}
        data-testid="top3-toggle"
        className={cn(
          'relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/10 text-white/70 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80',
          item.completed && 'bg-accent/80 text-slate-900 shadow-glass'
        )}
        whileTap={{ scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      >
        <motion.svg
          width={22}
          height={22}
          viewBox="0 0 24 24"
          strokeWidth={2.6}
          stroke="currentColor"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={{ pathLength: item.completed ? 1 : 0 }}
          transition={{ duration: 0.22, ease: 'easeInOut' }}
        >
          <path d={checkPath} />
        </motion.svg>
        <motion.span
          className="absolute inset-0 rounded-full bg-accent/30"
          initial={false}
          animate={{ opacity: item.completed ? 1 : 0 }}
          transition={{ duration: 0.24 }}
        />
      </motion.button>

      <div className="flex flex-1 flex-col gap-2">
        <span className="text-xs uppercase tracking-[0.4em] text-white/40">
          Slot {item.order + 1}
        </span>
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value.slice(0, 80))}
          onBlur={handleCommit}
          onKeyDown={handleKeyDown}
          ref={attachInputRef}
          placeholder="Add a crisp one-liner"
          data-testid="top3-item-input"
          aria-label={`Top ${item.order + 1} focus`}
          className={cn(
            'border-none bg-transparent px-0 text-lg font-medium text-white focus-visible:outline-none',
            item.completed && 'text-white/80 line-through decoration-white/50'
          )}
        />
      </div>
    </motion.li>
  );
};

export default Top3Item;
