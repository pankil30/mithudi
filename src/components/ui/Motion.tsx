'use client';

import { useEffect, useMemo, useRef, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { animate, motion, useInView, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { hashString, rng } from '@/components/art/color';
import { cn } from '@/lib/format';

const ease = [0.22, 1, 0.36, 1] as const;

/** Thin gold thread across the top of the page that fills as you scroll. */
export function ScrollThread() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  return <motion.div aria-hidden style={{ scaleX }} className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-gold via-saffron to-saffron-deep" />;
}

/** Heading text whose words rise and settle one after another as it scrolls into view. */
export function SplitText({ text, delay = 0, className }: { text: string; delay?: number; className?: string }) {
  const words = text.split(' ');
  return (
    <motion.span
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: delay } } }}
    >
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} aria-hidden>
          <motion.span
            className="inline-block origin-bottom-left"
            variants={{ hidden: { opacity: 0, y: '0.55em', rotate: 5 }, show: { opacity: 1, y: 0, rotate: 0, transition: { duration: 0.8, ease } } }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </motion.span>
  );
}

/** Counts up to a number like "14" or "5 kg" the first time it scrolls into view. */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    const m = value.match(/^(\d+)(.*)$/);
    if (!inView || reduce || !el || !m || +m[1] === 0) return;
    const controls = animate(0, +m[1], {
      duration: 1.6,
      ease,
      onUpdate: (v) => {
        el.textContent = Math.round(v) + m[2];
      },
    });
    return () => {
      controls.stop();
      el.textContent = value;
    };
  }, [inView, reduce, value]);
  return <span ref={ref}>{value}</span>;
}

/** Tilts its content towards the mouse in 3D, with a soft sheen that follows the cursor. */
export function Tilt({ children, className, max = 6 }: { children: ReactNode; className?: string; max?: number }) {
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const glow = useMotionValue(0);
  const spring = { stiffness: 180, damping: 18, mass: 0.4 };
  const rotateX = useSpring(rx, spring);
  const rotateY = useSpring(ry, spring);
  const opacity = useSpring(glow, spring);
  const background = useMotionTemplate`radial-gradient(420px circle at ${mx}% ${my}%, rgb(255 255 255 / 0.24), transparent 60%)`;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    rx.set((0.5 - py) * max * 2);
    ry.set((px - 0.5) * max * 2);
    mx.set(px * 100);
    my.set(py * 100);
    glow.set(1);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
    glow.set(0);
  };

  return (
    <motion.div onPointerMove={onMove} onPointerLeave={reset} style={{ rotateX, rotateY, transformPerspective: 900 }} className={cn('relative', className)}>
      {children}
      <motion.div aria-hidden style={{ background, opacity }} className="pointer-events-none absolute inset-0 rounded-[inherit]" />
    </motion.div>
  );
}

/* ── drifting spices ───────────────────────────────── */

const SPICE = [
  // fennel seed
  (c?: string) => (
    <svg viewBox="0 0 24 10" width="22" height="9">
      <ellipse cx="12" cy="5" rx="10" ry="3.2" fill={c ?? '#8C9A5B'} />
      <line x1="4" x2="20" y1="5" y2="5" stroke={c ? 'none' : '#62703A'} strokeWidth="0.7" />
    </svg>
  ),
  // saffron strand
  (c?: string) => (
    <svg viewBox="0 0 26 10" width="26" height="10" fill="none" strokeLinecap="round">
      <path d="M2 8 q8 -6 17 -3" stroke={c ?? '#C0392B'} strokeWidth="1.6" />
      <path d="M19 5 l5 -2.5" stroke={c ?? '#E67E22'} strokeWidth="2.2" />
    </svg>
  ),
  // rose petal
  (c?: string) => (
    <svg viewBox="-12 -24 24 26" width="18" height="20">
      <path d="M0 0 C-9 -6 -9 -19 1 -22 C11 -20 12 -7 3 0 C2 1 1 1 0 0Z" fill={c ?? '#D8577A'} />
    </svg>
  ),
];

/**
 * Fennel seeds, saffron strands and rose petals drifting slowly behind the content.
 * They lean gently away from the mouse; positions are seeded so server and client match.
 */
export function FloatingSpices({ seed, count = 14, tone = 'warm', className }: { seed: string; count?: number; tone?: 'warm' | 'gold'; className?: string }) {
  const bits = useMemo(() => {
    const r = rng(hashString(`${seed}:spices`));
    return Array.from({ length: count }, (_, i) => ({
      kind: i % SPICE.length,
      near: i % 2 === 0,
      style: {
        left: `${(r() * 100).toFixed(2)}%`,
        top: `${(r() * 100).toFixed(2)}%`,
        scale: (0.7 + r() * 0.8).toFixed(2),
        '--rot': `${Math.round(r() * 360)}deg`,
        '--spin': `${Math.round((r() - 0.5) * 160)}deg`,
        '--dx': `${Math.round((r() - 0.5) * 70)}px`,
        '--dy': `${Math.round(-20 - r() * 50)}px`,
        animationDuration: `${(9 + r() * 10).toFixed(1)}s`,
        animationDelay: `${(-r() * 12).toFixed(1)}s`,
      } as CSSProperties,
    }));
  }, [seed, count]);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 40, damping: 16 });
  const sy = useSpring(py, { stiffness: 40, damping: 16 });
  const nearX = useTransform(sx, (v) => v * -26);
  const nearY = useTransform(sy, (v) => v * -18);
  const farX = useTransform(sx, (v) => v * -10);
  const farY = useTransform(sy, (v) => v * -7);
  useEffect(() => {
    const onMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [px, py]);

  const color = tone === 'gold' ? '#C9A66B' : undefined;
  const layer = (near: boolean) =>
    bits
      .filter((b) => b.near === near)
      .map((b, i) => (
        <span key={i} className="spice absolute" style={b.style}>
          {SPICE[b.kind](color)}
        </span>
      ));

  return (
    <motion.div
      aria-hidden
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.8, delay: 0.4 }}
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <motion.div style={{ x: farX, y: farY }} className={cn('absolute inset-0 blur-[1px]', tone === 'gold' ? 'opacity-25' : 'opacity-45')}>
        {layer(false)}
      </motion.div>
      <motion.div style={{ x: nearX, y: nearY }} className={cn('absolute inset-0', tone === 'gold' ? 'opacity-40' : 'opacity-75')}>
        {layer(true)}
      </motion.div>
    </motion.div>
  );
}

/* ── pointer helpers ───────────────────────────────── */

/** Feeds the cursor position to the `.spotlight` glow on the hovered element. */
export function trackPointer(e: MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
}

const BURST = ['#8C9A5B', '#A3AD6C', '#E8A87C', '#D98B57', '#C9A66B', '#D8577A', '#C0392B'];

/** Tosses a handful of mukhvas seeds up out of an element — used when something lands in the bag. */
export function seedBurst(target: Element) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = target.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  for (let i = 0; i < 18; i++) {
    const el = document.createElement('span');
    const angle = -Math.PI * (0.1 + Math.random() * 0.8);
    const dist = 50 + Math.random() * 80;
    const x = Math.cos(angle) * dist;
    const y = Math.sin(angle) * dist;
    const spin = (Math.random() - 0.5) * 720;
    el.style.cssText = `position:fixed;left:${cx}px;top:${cy}px;width:10px;height:4px;border-radius:50%;background:${BURST[i % BURST.length]};pointer-events:none;z-index:90`;
    document.body.appendChild(el);
    el.animate(
      [
        { transform: 'translate(-50%, -50%) rotate(0deg) scale(0.4)', opacity: 1, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${spin * 0.6}deg) scale(1)`, opacity: 1, offset: 0.5, easing: 'ease-in' },
        { transform: `translate(calc(-50% + ${x * 1.2}px), calc(-50% + ${y + 70}px)) rotate(${spin}deg) scale(0.8)`, opacity: 0 },
      ],
      { duration: 800 + Math.random() * 400 },
    ).onfinish = () => el.remove();
  }
}
