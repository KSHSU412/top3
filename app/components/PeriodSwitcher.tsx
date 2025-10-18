'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from './ui/button';
import { PERIOD_NAV } from '@/lib/date';
import { PeriodType } from '@/lib/types';
import { cn } from '@/lib/utils';

interface PeriodSwitcherProps {
  activeType: PeriodType;
}

const PeriodSwitcher = ({ activeType }: PeriodSwitcherProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const firstPaletteButton = useRef<HTMLButtonElement>(null);

  const keyBindings = useMemo(
    () =>
      PERIOD_NAV.reduce<Record<string, string>>((acc, option, index) => {
        acc[String(index + 1)] = option.href;
        return acc;
      }, {}),
    []
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (event.key === 'Escape' && paletteOpen) {
        event.preventDefault();
        setPaletteOpen(false);
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const isTyping =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isTyping) {
        return;
      }

      const lowerKey = event.key.toLowerCase();
      if (lowerKey === 's') {
        event.preventDefault();
        router.push('/stats');
        return;
      }

      const destination = keyBindings[event.key];
      if (destination) {
        event.preventDefault();
        router.push(destination as '/week' | '/month' | '/quarter' | '/');
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [keyBindings, paletteOpen, router]);

  useEffect(() => {
    if (!paletteOpen) {
      return;
    }
    const id = window.requestAnimationFrame(() => {
      firstPaletteButton.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [paletteOpen]);

  const closePalette = () => setPaletteOpen(false);

  const statsActive = pathname.startsWith('/stats');

  return (
    <>
      <nav
        aria-label="Period switcher"
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-2 backdrop-blur-xl"
      >
        {PERIOD_NAV.map((option, index) => {
          const isActive =
            activeType === option.type || (option.href !== '/' && pathname.startsWith(option.href));
          return (
            <Button
              key={option.type}
              asChild
              variant={isActive ? 'glassy' : 'ghost'}
              aria-current={isActive ? 'page' : undefined}
              aria-keyshortcuts={String(index + 1)}
            >
              <Link href={option.href} className="px-4 py-2 text-sm font-medium">
                {option.label}
                <span className="ml-2 rounded-full bg-white/10 px-2 py-1 text-[11px] font-semibold text-white/70">
                  {index + 1}
                </span>
              </Link>
            </Button>
          );
        })}
        <Button
          asChild
          variant={statsActive ? 'glassy' : 'ghost'}
          aria-keyshortcuts="s"
        >
          <Link href="/stats" className="px-4 py-2 text-sm font-medium">
            Performance
            <span className="ml-2 rounded-full bg-white/10 px-2 py-1 text-[11px] font-semibold text-white/70">
              S
            </span>
          </Link>
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => setPaletteOpen(true)}
          aria-label="Open quick switcher (⌘K)"
        >
          ⌘K
        </Button>
      </nav>

      <AnimatePresence>
        {paletteOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/70 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="presentation"
            onClick={closePalette}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Switch period"
              initial={{ scale: 0.9, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 16 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="mt-24 w-full max-w-md overflow-hidden rounded-3xl border border-glass-border bg-slate-900/70 p-6 shadow-glass backdrop-blur-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <header className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">Quick switch</h2>
                <span className="rounded-full bg-white/10 px-2 py-1 text-xs text-white/70">
                  Escape
                </span>
              </header>

              <div className="flex flex-col gap-2">
                {PERIOD_NAV.map((option, index) => (
                  <Button
                    key={option.type}
                    ref={index === 0 ? firstPaletteButton : undefined}
                    type="button"
                    variant={option.type === activeType ? 'glassy' : 'subtle'}
                    className={cn(
                      'justify-between px-4 py-3 text-left text-base',
                      option.type === activeType && 'border border-accent/40 bg-accent/10 text-white'
                    )}
                    onClick={() => {
                      router.push(option.href as '/week' | '/month' | '/quarter' | '/');
                      closePalette();
                    }}
                  >
                    <span className="flex flex-col">
                      <span>{option.label}</span>
                      <span className="text-xs text-white/60">{option.hint}</span>
                    </span>
                    <span className="rounded-full bg-white/10 px-2 py-1 text-[11px] font-semibold text-white/70">
                      ⌘K · {index + 1}
                    </span>
                  </Button>
                ))}
                <Button
                  type="button"
                  variant={statsActive ? 'glassy' : 'subtle'}
                  className="justify-between px-4 py-3 text-left text-base"
                  onClick={() => {
                    router.push('/stats');
                    closePalette();
                  }}
                >
                  <span className="flex flex-col">
                    <span>Performance</span>
                    <span className="text-xs text-white/60">Review streaks &amp; momentum</span>
                  </span>
                  <span className="rounded-full bg-white/10 px-2 py-1 text-[11px] font-semibold text-white/70">
                    S
                  </span>
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PeriodSwitcher;
