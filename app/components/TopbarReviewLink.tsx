'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export const TopbarReviewLink = () => {
  const pathname = usePathname();
  const active = Boolean(pathname?.startsWith('/review'));

  return (
    <Link
      href="/review"
      className={cn(
        'rounded-2xl px-4 py-2 text-sm font-medium transition',
        active ? 'bg-white/10 text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'
      )}
      aria-current={active ? 'page' : undefined}
    >
      Review
    </Link>
  );
};
