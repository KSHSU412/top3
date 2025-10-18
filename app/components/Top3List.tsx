'use client';

import { useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import Top3Item from './Top3Item';
import { Button } from './ui/button';
import { PeriodType, Top3ItemRecord } from '@/lib/types';

interface Top3ListProps {
  items: Top3ItemRecord[];
  periodType: PeriodType;
  periodKey: string;
  loading: boolean;
  onCommitTitle: (id: string, title: string) => Promise<void>;
  onToggleComplete: (id: string) => Promise<void>;
}

const Top3List = ({
  items,
  loading,
  onCommitTitle,
  onToggleComplete,
  periodKey,
  periodType
}: Top3ListProps) => {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const registerInputRef = useCallback((id: string, node: HTMLInputElement | null) => {
    inputRefs.current[id] = node;
  }, []);

  useEffect(() => {
    const existingIds = new Set(items.map((item) => item.id));
    for (const id of Object.keys(inputRefs.current)) {
      if (!existingIds.has(id)) {
        delete inputRefs.current[id];
      }
    }
  }, [items]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.defaultPrevented) {
        return;
      }
      if (!event.altKey || event.metaKey || event.ctrlKey) {
        return;
      }

      const slot = Number.parseInt(event.key, 10);
      if (!Number.isInteger(slot) || slot < 1 || slot > 3) {
        return;
      }

      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        if (!event.shiftKey) {
          return;
        }
      }

      const targetItem = items.find((item) => item.order === slot - 1);
      if (!targetItem) {
        return;
      }

      event.preventDefault();

      if (event.shiftKey) {
        void onToggleComplete(targetItem.id);
        return;
      }

      const node = inputRefs.current[targetItem.id];
      node?.focus({ preventScroll: false });
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [items, onToggleComplete]);

  const handleBlockingAdd = () => {
    toast('Only three items fit in TOP 3.', {
      description: 'Refine the set—focus beats volume.',
      duration: 3200
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={`placeholder-${index}`}
            className="h-20 animate-pulse rounded-3xl border border-white/10 bg-white/5"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <motion.ol
        layout
        className="flex flex-col gap-4"
        aria-label={`Top three focus items for ${periodType} period ${periodKey}`}
      >
        {items.map((item) => (
          <Top3Item
            key={item.id}
            item={item}
            onToggleComplete={onToggleComplete}
            onCommitTitle={onCommitTitle}
            registerInputRef={registerInputRef}
          />
        ))}
      </motion.ol>
      <Button
        type="button"
        variant="ghost"
        className="self-start text-sm font-medium text-white/70 underline-offset-4 hover:text-white hover:underline"
        onClick={handleBlockingAdd}
      >
        Add another focus
      </Button>
    </div>
  );
};

export default Top3List;
