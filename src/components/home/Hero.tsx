'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useScroll, useTransform } from 'framer-motion';
import { Leaf, ShieldCheck, Sparkles } from 'lucide-react';
import { TableScene, type SceneDrop } from '@/components/art/Scene';
import { ButtonLink } from '@/components/ui/Button';
import { FloatingSpices } from '@/components/ui/Motion';
import { localProducts } from '@/lib/catalog';

const heroJars = ['royal-paan-mukhvas', 'kesar-pista-royale', 'rose-gulkand-fennel'].map((slug) => {
  const p = localProducts.find((x) => x.slug === slug)!;
  return { art: p.art, name: p.name, seed: p.slug };
});

// Same order as heroJars: the centre jar lands first, then left, then right.
const jarDrops = [
  { delay: 0.5, startRotate: -12 },
  { delay: 0.2, startRotate: 6 },
  { delay: 0.8, startRotate: 10 },
];

/** On the intro, the text starts once the first jars have landed. */
const INTRO_TEXT_DELAY = 1.1;

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);

  // The falling-jars intro plays on every page load. null until the client has checked the
  // reduced-motion setting, so server and first client render match.
  const [phase, setPhase] = useState<'intro' | 'plain' | null>(null);
  useLayoutEffect(() => {
    setPhase(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'plain' : 'intro');
  }, []);
  const intro = phase === 'intro';
  const show = phase !== null;

  // A tiny thud through the whole scene each time a jar lands.
  const sceneRef = useRef<HTMLDivElement>(null);
  const thud = () => {
    if (sceneRef.current) animate(sceneRef.current, { x: [0, -1.5, 1, 0], y: [0, 2, -1, 0] }, { duration: 0.15 });
  };
  const drop = (fall: number): SceneDrop => ({ play: intro, fall, jars: jarDrops, onImpact: thud });

  /** Text entrance: staggered 0.1s apart after the jars land on the intro, the usual timing otherwise. */
  const rise = (i: number, plainDelay: number, from: { x?: number; y?: number; rotate?: number; filter?: string } = { y: 14 }, duration = 0.8) => {
    const hidden = { opacity: 0, ...from };
    const shown = { opacity: 1, ...(from.x !== undefined && { x: 0 }), ...(from.y !== undefined && { y: 0 }), ...(from.rotate !== undefined && { rotate: 0 }), ...(from.filter && { filter: 'blur(0px)' }) };
    return {
      initial: hidden,
      animate: show ? shown : hidden,
      transition: { delay: intro ? INTRO_TEXT_DELAY + i * 0.1 : plainDelay, duration, ease },
    };
  };
  const line = { y: 44, rotate: 4, filter: 'blur(10px)' };

  return (
    <section ref={ref} className="relative isolate overflow-hidden">
      <motion.div style={{ scale, y }} className="absolute inset-0 -z-10">
        <motion.div initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, ease }} className="h-full w-full">
          <div ref={sceneRef} className="h-full w-full">
            {/* desktop falls ≈120% of the hero height, mobile ≈80% */}
            <TableScene jars={heroJars} xStart={0.57} xSpan={0.35} drop={drop(1.2)} className="hidden h-full w-full lg:block" />
            <TableScene
              jars={heroJars}
              width={600}
              height={1000}
              xStart={0.27}
              xSpan={0.46}
              tableRatio={0.8}
              jarScale={0.52}
              align="xMidYMax"
              drop={drop(0.8)}
              className="h-full w-full lg:hidden"
            />
          </div>
        </motion.div>
      </motion.div>
      {/* soft overlay: cream wash for legible type on the left, fading into the photograph */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-cream/90 via-cream/60 to-cream/10 lg:bg-gradient-to-r lg:from-cream lg:from-25% lg:via-cream/70 lg:via-40% lg:to-transparent lg:to-58%" />
      <div className="grain absolute inset-0 -z-10 opacity-60" />
      <FloatingSpices seed="hero" count={18} className="-z-10" />

      <div className="container-x flex min-h-[88svh] items-start pt-14 pb-[46vh] sm:pt-20 lg:min-h-[86vh] lg:items-center lg:py-24">
        <div className="max-w-xl">
          <motion.p {...rise(0, 0.2, { y: 12 })} className="eyebrow">
            Handcrafted in Gujarat · Small-batch
          </motion.p>
          <h1 className="brand-gu mt-5 text-[56px] leading-[1.02] font-bold text-maroon sm:text-7xl lg:text-[88px]" lang="gu">
            <motion.span {...rise(1, 0.3, line, 1.1)} className="block origin-bottom-left">
              Mother Hand
            </motion.span>
            <motion.span {...rise(2, 0.48, line, 1.1)} className="block origin-bottom-left text-saffron-deep">
              મુખવાસ
            </motion.span>
          </h1>
          <motion.p {...rise(3, 0.55, { y: 18 }, 0.9)} className="mt-5 font-serif text-3xl text-maroon italic sm:text-4xl">
            Sweet Moments. Fresh Breath.
          </motion.p>
          <motion.p {...rise(4, 0.75, { y: 14 }, 0.9)} className="mt-5 max-w-md text-[15px] leading-relaxed text-muted sm:text-base">
            Roasted fennel, fragrant gulkand and Kashmiri saffron — family recipes, slow-made in small batches and sealed in glass jars worth keeping.
          </motion.p>
          <motion.div {...rise(5, 0.9, { y: 12 })} className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/shop" size="lg">
              Shop the Collection
            </ButtonLink>
            <ButtonLink href="/gifting" size="lg" variant="outline" className="bg-cream/60 backdrop-blur">
              Explore Gifting
            </ButtonLink>
          </motion.div>
          <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-maroon/80">
            {[
              { icon: ShieldCheck, text: 'Supari & tobacco-free' },
              { icon: Leaf, text: 'No artificial preservatives' },
              { icon: Sparkles, text: 'Reusable glass jars' },
            ].map(({ icon: Icon, text }, i) => (
              <motion.li key={text} {...rise(6 + i, 1.15 + i * 0.12, { x: -14 }, 0.7)} className="flex items-center gap-1.5">
                <Icon className="h-4 w-4 text-leaf-deep" /> {text}
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
