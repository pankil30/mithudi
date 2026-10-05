'use client';

import { useEffect, type ReactNode } from 'react';
import { motion } from 'framer-motion';

/** One drop: fall, land, two shrinking bounces. Impact happens at IMPACT × DURATION seconds. */
const DURATION = 1.25;
const IMPACT = 0.4;
const times = [0, IMPACT, 0.58, 0.76, 0.88, 1];
const ease = ['easeIn', 'easeOut', 'easeIn', 'easeOut', 'easeIn'] as const;

export interface BottleBurst {
  /** Centre of the jar's base, in the scene's coordinates. */
  x: number;
  y: number;
  scale: number;
  colors: string[];
}

/**
 * Drops an SVG jar from above the scene onto its resting spot. Must be rendered inside an <svg>;
 * all distances are in that SVG's user units. Only transform and opacity are animated, and the
 * end state is identical to rendering `shadow` and `children` directly.
 */
export function FallingBottle({
  play = true,
  delay = 0,
  startRotate = 0,
  distance,
  shadow,
  burst,
  onImpact,
  children,
}: {
  /** false renders the bottle already at rest, with no animation. */
  play?: boolean;
  delay?: number;
  /** Tilt in degrees while falling; settles back to 0. */
  startRotate?: number;
  /** How far above its resting spot the bottle starts. */
  distance: number;
  /** Contact shadow on the shelf; grows and darkens as the bottle lands. */
  shadow?: ReactNode;
  /** A few seeds kicked out from the base on impact. */
  burst?: BottleBurst;
  onImpact?: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!play || !onImpact) return;
    const t = setTimeout(onImpact, (delay + DURATION * IMPACT) * 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, delay]);

  if (!play) {
    return (
      <g>
        {shadow}
        {children}
      </g>
    );
  }

  const r = startRotate;
  const transition = { duration: DURATION, delay, times, ease: [...ease] };
  return (
    <g>
      {shadow && (
        <motion.g
          initial={{ scale: 0.35, opacity: 0.15 }}
          animate={{ scale: [0.35, 1, 0.86, 1, 0.95, 1], opacity: [0.15, 1, 0.75, 1, 0.9, 1] }}
          transition={transition}
        >
          {shadow}
        </motion.g>
      )}
      <motion.g
        initial={{ y: -distance, rotate: r, opacity: 0 }}
        animate={{
          y: [-distance, 0, -distance * 0.026, 0, -distance * 0.009, 0],
          rotate: [r, r * 0.5, -r * 0.18, r * 0.08, 0, 0],
          opacity: 1,
        }}
        transition={{ ...transition, opacity: { duration: 0.2, delay } }}
        style={{ originX: 0.5, originY: 1, willChange: 'transform' }}
      >
        {children}
      </motion.g>
      {burst &&
        Array.from({ length: 8 }, (_, i) => {
          const dir = i % 2 ? 1 : -1;
          const s = burst.scale;
          const dx = dir * (28 + i * 9) * s;
          const up = (16 + ((i * 7) % 20)) * s;
          return (
            <motion.ellipse
              key={i}
              cx={burst.x + dir * 58 * s}
              cy={burst.y}
              rx={5 * s}
              ry={1.9 * s}
              fill={burst.colors[i % burst.colors.length]}
              initial={{ x: 0, y: 0, rotate: 0, opacity: 0 }}
              animate={{ x: [0, dx * 0.6, dx], y: [0, -up, 6 * s], rotate: [0, dir * 140, dir * 220], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 0.7, delay: delay + DURATION * IMPACT, times: [0, 0.45, 1], ease: ['easeOut', 'easeIn'], opacity: { duration: 0.7, delay: delay + DURATION * IMPACT, times: [0, 0.05, 0.7, 1] } }}
            />
          );
        })}
    </g>
  );
}
