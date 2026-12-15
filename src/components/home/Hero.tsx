'use client';

import { motion } from 'framer-motion';
import { Leaf, ShieldCheck, Sparkles } from 'lucide-react';
import { JarSvg } from '@/components/art/Jar';
import { ButtonLink } from '@/components/ui/Button';
import { localProducts } from '@/lib/catalog';

// Left, centre, right on the stage; the centre jar stands tallest.
const heroJars = ['kesar-pista-royale', 'royal-paan-mukhvas', 'rose-gulkand-fennel'].map((slug) => {
  const p = localProducts.find((x) => x.slug === slug)!;
  return { art: p.art, name: p.name, seed: p.slug };
});

const trust = [
  { icon: ShieldCheck, text: 'Supari & tobacco-free' },
  { icon: Leaf, text: 'No artificial preservatives' },
  { icon: Sparkles, text: 'Reusable glass jars' },
];

const ease = [0.22, 1, 0.36, 1] as const;

const rise = (delay: number, y = 18) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.9, ease },
});

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-cream">
      <div className="grain absolute inset-0 -z-10 opacity-60" />

      <div className="container-x pt-14 text-center sm:pt-20 lg:pt-24">
        <motion.p {...rise(0.1, 12)} className="eyebrow">
          Handcrafted in Gujarat · Small-batch
        </motion.p>
        <motion.h1 {...rise(0.2, 32)} className="brand-gu mt-5 text-[56px] leading-[1.02] font-bold text-maroon sm:text-7xl lg:text-[112px]">
          Mother Hand
        </motion.h1>
        <motion.div {...rise(0.35)} className="mt-5 flex items-center justify-center gap-4">
          <span className="h-px w-10 bg-maroon sm:w-20" />
          <p className="font-serif text-2xl text-maroon italic sm:text-4xl">Sweet Moments. Fresh Breath.</p>
          <span className="h-px w-10 bg-maroon sm:w-20" />
        </motion.div>
        <motion.p {...rise(0.5, 14)} className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-muted sm:text-base">
          Roasted fennel, fragrant gulkand and Kashmiri saffron — family recipes, slow-made in small batches and sealed in glass jars worth keeping.
        </motion.p>
        <motion.div {...rise(0.65, 12)} className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/shop" size="lg">
            Shop the Collection
          </ButtonLink>
          <ButtonLink href="/gifting" size="lg" variant="outline">
            Explore Gifting
          </ButtonLink>
        </motion.div>
      </div>

      <div className="container-x mt-12 sm:mt-16">
        <motion.div {...rise(0.8, 40)} className="relative overflow-hidden rounded-t-[40px] bg-sand ring-1 ring-line">
          <div className="mx-auto grid max-w-3xl grid-cols-3 items-end gap-2 px-4 pt-10 sm:gap-8 sm:px-10 sm:pt-14">
            {heroJars.map((j, i) => (
              <motion.div
                key={j.seed}
                initial={{ opacity: 0, y: 60 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 + i * 0.15, duration: 1, ease }}
                className={i === 1 ? '' : 'px-2 sm:px-6'}
              >
                <JarSvg art={j.art} name={j.name} seed={j.seed} className="block h-auto w-full" />
              </motion.div>
            ))}
          </div>
          <div className="h-3 bg-maroon" />
        </motion.div>
      </div>

      <div className="bg-maroon text-cream">
        <ul className="container-x grid divide-y divide-cream/15 text-[15px] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {trust.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center justify-center gap-2 py-4">
              <Icon className="h-4 w-4" /> {text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
