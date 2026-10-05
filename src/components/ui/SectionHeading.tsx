'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/format';
import { SplitText } from './Motion';
import { Reveal } from './Reveal';

/** Gold divider: the diamond spins in, then the two lines draw outwards from it. */
export function Ornament({ className }: { className?: string }) {
  const line = { hidden: { pathLength: 0, opacity: 0 }, show: { pathLength: 1, opacity: 1, transition: { duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] as const } } };
  const dot = { hidden: { scale: 0 }, show: { scale: 1, transition: { type: 'spring' as const, stiffness: 300, damping: 14, delay: 0.35 } } };
  return (
    <motion.svg viewBox="0 0 120 12" className={cn('h-3 w-28 text-gold', className)} aria-hidden initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }}>
      <motion.path d="M46 6H0" stroke="currentColor" strokeWidth="0.8" variants={line} />
      <motion.path d="M74 6h46" stroke="currentColor" strokeWidth="0.8" variants={line} />
      <motion.path
        d="M60 1l5 5-5 5-5-5z"
        fill="currentColor"
        variants={{ hidden: { scale: 0, rotate: -180 }, show: { scale: 1, rotate: 0, transition: { duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] } } }}
      />
      <motion.circle cx="50" cy="6" r="1.4" fill="currentColor" variants={dot} />
      <motion.circle cx="70" cy="6" r="1.4" fill="currentColor" variants={dot} />
    </motion.svg>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = 'center',
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: 'center' | 'left';
  className?: string;
}) {
  return (
    <Reveal className={cn('max-w-2xl', align === 'center' ? 'mx-auto text-center' : '', className)}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="mt-3 text-4xl leading-[1.05] font-medium sm:text-5xl">{typeof title === 'string' ? <SplitText text={title} /> : title}</h2>
      <Ornament className={cn('mt-5', align === 'center' ? 'mx-auto' : '')} />
      {intro && <p className="mt-5 text-[15px] leading-relaxed text-muted sm:text-base">{intro}</p>}
    </Reveal>
  );
}
