'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { FloatingSpices, SplitText } from './Motion';
import { Ornament } from './SectionHeading';

const ease = [0.22, 1, 0.36, 1] as const;

export function PageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-cream-deep to-cream">
      <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 animate-glow rounded-full bg-saffron/15 blur-3xl" />
      <FloatingSpices seed={eyebrow} count={10} />
      <div className="container-x relative py-16 text-center sm:py-24">
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="eyebrow">
          {eyebrow}
        </motion.p>
        {typeof title === 'string' ? (
          <h1 className="mx-auto mt-4 max-w-3xl text-5xl leading-[1.02] font-medium sm:text-7xl">
            <SplitText text={title} delay={0.1} />
          </h1>
        ) : (
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.9, ease }}
            className="mx-auto mt-4 max-w-3xl text-5xl leading-[1.02] font-medium sm:text-7xl"
          >
            {title}
          </motion.h1>
        )}
        <Ornament className="mx-auto mt-6" />
        {intro && (
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.8, ease }}
            className="mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-muted sm:text-lg"
          >
            {intro}
          </motion.p>
        )}
        {children}
      </div>
    </section>
  );
}
