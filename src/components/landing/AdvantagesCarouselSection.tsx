import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';
import { Product, ProductCategory } from '../../data/products';
import {
  ADVANTAGE_CARDS,
  AdvantageSlideItem,
  getAdvantagePair,
  getShowcaseProductHref,
  resolveShowcaseProduct,
  stepCircularIndex,
} from '../../utils/landingLogic';
import { EASE_CINEMATIC, ScrollReveal } from '../MotionPrimitives';

interface AdvantagesCarouselSectionProps {
  products: Product[];
  onInspectProduct: (product: Product) => void;
  onExploreProducts?: (category?: 'all' | ProductCategory) => void;
}

export function AdvantagesCarouselSection({
  products,
  onInspectProduct,
  onExploreProducts,
}: AdvantagesCarouselSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const totalSlides = Math.ceil(ADVANTAGE_CARDS.length / 2);
  const [slideIndex, setSlideIndex] = useState(0);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  const visiblePair = useMemo(
    () => getAdvantagePair(slideIndex, ADVANTAGE_CARDS),
    [slideIndex]
  );

  const resolveCardProduct = (item: AdvantageSlideItem): Product | null =>
    resolveShowcaseProduct(products, {
      preferredHandles: item.preferredHandles,
      matchKeywords: item.matchKeywords,
      fallbackCategories: [item.fallbackCategory],
    });

  const handleOpenProduct = (item: AdvantageSlideItem) => {
    const target = resolveCardProduct(item);
    if (target) {
      onInspectProduct(target);
    } else {
      onExploreProducts?.(item.fallbackCategory);
    }
  };

  const handleStep = (delta: number) => {
    setSlideIndex((prev) => stepCircularIndex(prev, delta, totalSlides));
  };

  return (
    <section
      id="advantages"
      aria-labelledby="advantages-heading"
      className="relative w-full overflow-hidden bg-[#05080F] py-24 sm:py-28 lg:py-32 text-white scroll-mt-20"
    >
      {/* Subtle atmospheric corner lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -left-32 top-16 h-[420px] w-[420px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(34, 211, 238, 0.1) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute -right-28 bottom-12 h-[440px] w-[440px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Two-column editorial header */}
        <ScrollReveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <h2
            id="advantages-heading"
            className="font-serif-editorial text-4xl font-light leading-[1.03] tracking-[-0.02em] sm:text-5xl lg:text-[56px]"
          >
            <span className="block text-white">Advantages You Won&apos;t</span>
            <span className="block text-slate-400/75">Find Elsewhere.</span>
          </h2>

          <p className="max-w-sm text-sm leading-relaxed text-slate-400 lg:pb-1">
            Precision EZVIZ optics, intelligent on-device AI detection, and
            sealed weatherproof engineering—delivered with genuine 2-year local
            Sri Lankan warranty support.
          </p>
        </ScrollReveal>

        {/* 2-Card Glassmorphism Showcase Carousel */}
        <div
          data-testid="advantages-carousel"
          className="mt-12 lg:mt-14 min-h-[340px]"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`adv-slide-${slideIndex}`}
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 18 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.42, ease: EASE_CINEMATIC }}
              className="grid grid-cols-1 gap-6 lg:grid-cols-2"
            >
              {visiblePair.map((card) => {
                const isCyan = card.theme === 'cyan';
                const isImageRight = card.imageSide === 'right';
                const isBroken = Boolean(brokenIds[card.id]);
                const matchedProduct = resolveCardProduct(card);
                const targetHref = getShowcaseProductHref(
                  matchedProduct,
                  card.fallbackCategory
                );

                return (
                  <article
                    key={card.id}
                    data-testid={`advantage-card-${card.id}`}
                    className={`group relative flex min-h-[340px] sm:min-h-[360px] flex-col justify-between overflow-hidden rounded-[28px] border bg-[#0A1120]/75 p-6 sm:p-8 backdrop-blur-2xl transition-colors duration-300 ${
                      isCyan
                        ? 'border-cyan-300/20 hover:border-cyan-300/45 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.1)]'
                        : 'border-indigo-300/20 hover:border-indigo-300/45 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.1)]'
                    }`}
                  >
                    {/* Card theme ambient radial glow */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute h-72 w-72 rounded-full blur-3xl transition-opacity duration-500 group-hover:opacity-100 opacity-80 ${
                        isCyan
                          ? '-left-16 -bottom-16'
                          : '-right-12 -top-12'
                      }`}
                      style={{
                        background: isCyan
                          ? 'radial-gradient(circle, rgba(34, 211, 238, 0.28) 0%, rgba(14, 165, 233, 0.08) 48%, transparent 74%)'
                          : 'radial-gradient(circle, rgba(129, 140, 248, 0.3) 0%, rgba(168, 85, 247, 0.12) 48%, transparent 74%)',
                      }}
                    />

                    {/* Top-right circular inspect link (↗) */}
                    <a
                      href={targetHref}
                      data-testid={`advantage-inspect-${card.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleOpenProduct(card);
                      }}
                      aria-label={`Inspect ${matchedProduct?.name ?? card.title}`}
                      className={`absolute right-6 top-6 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white transition-all duration-200 hover:scale-105 hover:border-white hover:bg-white hover:text-[#05080F] focus-visible:outline-2 focus-visible:outline-offset-2 ${
                        isCyan
                          ? 'focus-visible:outline-cyan-300'
                          : 'focus-visible:outline-indigo-300'
                      }`}
                    >
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </a>

                    {/* Inner asymmetric split */}
                    <div
                      className={`relative z-10 flex h-full flex-col items-center gap-6 sm:gap-7 ${
                        isImageRight
                          ? 'sm:flex-row-reverse'
                          : 'sm:flex-row'
                      }`}
                    >
                      {/* Clickable Studio Camera Hardware Slot */}
                      <a
                        href={targetHref}
                        data-testid={`advantage-image-link-${card.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleOpenProduct(card);
                        }}
                        aria-label={`View ${matchedProduct?.name ?? card.title}`}
                        className="relative flex h-52 w-52 sm:h-60 sm:w-[44%] shrink-0 items-center justify-center rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
                      >
                        {!isBroken ? (
                          <img
                            src={card.imageUrl}
                            alt={card.imageAlt}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            onError={() =>
                              setBrokenIds((prev) => ({
                                ...prev,
                                [card.id]: true,
                              }))
                            }
                            className={`h-full w-full object-contain select-none transition-transform duration-500 ease-out ${
                              card.tilted
                                ? '-rotate-6 group-hover:-rotate-2 group-hover:scale-[1.04] drop-shadow-[0_24px_34px_rgba(0,0,0,0.78)]'
                                : 'group-hover:-translate-y-1.5 group-hover:scale-[1.04] drop-shadow-[0_24px_34px_rgba(0,0,0,0.82)]'
                            }`}
                          />
                        ) : (
                          <div className="flex h-44 w-44 flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-400">
                            <ShieldCheck
                              className="h-9 w-9 text-cyan-300"
                              aria-hidden="true"
                            />
                            <span className="mt-2 text-xs">{card.eyebrow}</span>
                          </div>
                        )}
                      </a>

                      {/* Editorial Copy & Highlight Stat */}
                      <div
                        className={`flex flex-1 flex-col justify-between self-stretch ${
                          isImageRight ? 'sm:pr-2' : 'sm:pr-10'
                        }`}
                      >
                        <div>
                          <p
                            className={`text-xs tracking-[0.04em] ${
                              isCyan ? 'text-cyan-300/90' : 'text-indigo-300/90'
                            }`}
                          >
                            {card.eyebrow}
                          </p>
                          <h3 className="mt-2.5 text-xl font-medium leading-snug text-white sm:text-[22px]">
                            {card.title}
                          </h3>
                          <p className="mt-3 text-sm leading-relaxed text-slate-400">
                            {card.description}
                          </p>
                        </div>

                        {card.headlineStat ? (
                          <div className="mt-6 border-t border-white/[0.08] pt-4">
                            <p
                              className={`font-serif-editorial text-4xl font-light tracking-[-0.02em] tabular-nums sm:text-[44px] leading-none ${
                                isCyan ? 'text-cyan-300' : 'text-indigo-200'
                              }`}
                            >
                              {card.headlineStat}
                            </p>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </article>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Carousel Controls (Bottom-Left) + Supporting Caption (Bottom-Right) */}
        <div className="mt-8 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous advantages slide"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-200 transition-all duration-200 hover:border-cyan-300/60 hover:bg-white/[0.1] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next advantages slide"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-200 transition-all duration-200 hover:border-cyan-300/60 hover:bg-white/[0.1] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <span
              data-testid="advantages-slide-counter"
              className="ml-2 font-mono text-xs text-slate-400 tabular-nums"
            >
              {String(slideIndex + 1).padStart(2, '0')} /{' '}
              {String(totalSlides).padStart(2, '0')}
            </span>
          </div>

          <p className="max-w-md text-xs leading-relaxed text-slate-400 sm:text-right">
            Every EZVIZ camera is dispatched sealed from our Nugegoda showroom
            with verified serial registration and complimentary app setup.
          </p>
        </div>
      </div>
    </section>
  );
}
