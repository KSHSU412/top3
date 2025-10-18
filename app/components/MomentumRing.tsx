'use client';

import { motion } from 'framer-motion';

interface MomentumRingProps {
  completed: number;
  momentum: number;
}

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const MomentumRing = ({ completed, momentum }: MomentumRingProps) => {
  const progress = Math.min(Math.max(completed / 3, 0), 1);
  const dashOffset = CIRCUMFERENCE - progress * CIRCUMFERENCE;

  return (
    <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] shadow-glass backdrop-blur-2xl">
      <svg viewBox="0 0 120 120" className="h-24 w-24 rotate-[-90deg]">
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={10}
          fill="none"
        />
        <motion.circle
          cx="60"
          cy="60"
          r={RADIUS}
          stroke="url(#ringGradient)"
          strokeWidth={12}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        />
        <defs>
          <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.4em] text-white/50">
          Momentum
        </p>
        <p className="text-2xl font-semibold text-white">{momentum}</p>
        <p className="text-[11px] text-white/60">{completed}/3</p>
      </div>
    </div>
  );
};

export default MomentumRing;
