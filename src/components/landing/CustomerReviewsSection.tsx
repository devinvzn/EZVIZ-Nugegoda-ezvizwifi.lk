import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Quote, Star } from 'lucide-react';
import {
  getVisibleReviewWindow,
  LUXURY_BUYER_REVIEWS,
  stepCircularIndex,
} from '../../utils/landingLogic';
import { EASE_CINEMATIC, ScrollReveal } from '../MotionPrimitives';

export function CustomerReviewsSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredSlot, setHoveredSlot] = useState<'left' | 'center' | 'right' | null>(
    null
  );
  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});

  const reviewWindow = useMemo(
    () => getVisibleReviewWindow(activeIndex, LUXURY_BUYER_REVIEWS),
    [activeIndex]
  );

  if (!reviewWindow) return null;

  const slots = [
    { position: 'left' as const, ...reviewWindow.left },
    { position: 'center' as const, ...reviewWindow.center },
    { position: 'right' as const, ...reviewWindow.right },
  ];

  const handleStep = (delta: number) => {
    setActiveIndex((prev) =>
      stepCircularIndex(prev, delta, LUXURY_BUYER_REVIEWS.length)
    );
  };

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative w-full overflow-hidden bg-[#05080F] py-24 sm:py-28 lg:py-32 text-white scroll-mt-20"
    >
      {/* Subtle central cyan atmosphere behind active review card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(34, 211, 238, 0.12) 0%, rgba(14, 116, 144, 0.04) 50%, transparent 75%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Serif Heading */}
        <ScrollReveal className="mx-auto max-w-2xl text-center">
          <h2
            id="reviews-heading"
            className="font-serif-editorial text-4xl font-light leading-[1.06] tracking-[-0.02em] text-white sm:text-5xl lg:text-[56px]"
          >
            Buyers On{' '}
            <span className="text-slate-300/80">Our Products</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Real feedback from homeowners, architects, and boutique businesses
            securing their properties across Sri Lanka with EZVIZ Wi-Fi cameras.
          </p>
        </ScrollReveal>

        {/* 3 Horizontal Glassmorphism Testimonial Cards */}
        <div
          data-testid="buyers-reviews-grid"
          className="mt-14 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3"
        >
          {slots.map(({ position, item, index }) => {
            const isCenter = position === 'center';
            const isHighlighted =
              hoveredSlot !== null ? hoveredSlot === position : isCenter;
            const isBroken = Boolean(brokenAvatars[item.id]);

            return (
              <motion.article
                key={`${position}-${item.id}`}
                data-testid={`review-card-${position}`}
                data-active={isCenter ? 'true' : 'false'}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 14 }
                }
                animate={{
                  opacity: isHighlighted ? 1 : 0.62,
                  y: isHighlighted ? -4 : 0,
                  scale: isHighlighted ? 1.01 : 0.985,
                }}
                transition={{ duration: 0.36, ease: EASE_CINEMATIC }}
                onMouseEnter={() => setHoveredSlot(position)}
                onMouseLeave={() => setHoveredSlot(null)}
                onClick={() => {
                  if (!isCenter) setActiveIndex(index);
                }}
                className={`relative flex flex-col justify-between rounded-[26px] border p-7 backdrop-blur-2xl transition-all duration-300 ${
                  isCenter ? '' : 'cursor-pointer'
                } ${
                  isHighlighted
                    ? 'border-cyan-300/60 bg-[#0B1526]/90 shadow-[0_24px_64px_-16px_rgba(34,211,238,0.28),inset_0_1px_0_rgba(165,243,252,0.25)]'
                    : 'border-white/[0.08] bg-[#080F1D]/65 shadow-[0_20px_48px_-20px_rgba(0,0,0,0.8)]'
                }`}
              >
                {/* Subtle cyan top-edge ambient sheen on highlighted card */}
                {isHighlighted ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent"
                  />
                ) : null}

                <div>
                  {/* Top Row: Customer Avatar + Verified Model */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      {!isBroken ? (
                        <img
                          src={item.avatarUrl}
                          alt={`${item.name} from ${item.city}`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={() =>
                            setBrokenAvatars((prev) => ({
                              ...prev,
                              [item.id]: true,
                            }))
                          }
                          className={`h-12 w-12 rounded-full object-cover ring-2 transition-all duration-300 ${
                            isHighlighted
                              ? 'ring-cyan-300/75'
                              : 'ring-white/15 grayscale-[25%]'
                          }`}
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-cyan-300/35 bg-cyan-400/10 text-sm font-medium text-cyan-200">
                          {item.name
                            .split(' ')
                            .map((part) => part[0])
                            .join('')
                            .slice(0, 2)}
                        </div>
                      )}
                      <div>
                        <p className="font-mono text-[11px] tracking-[0.04em] text-cyan-300/90">
                          {item.modelName}
                        </p>
                        <div
                          className="mt-1 flex items-center gap-0.5 text-[#FBBF24]"
                          aria-label="5 out of 5 stars"
                        >
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              className="h-3 w-3 fill-[#FBBF24] text-[#FBBF24]"
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <Quote
                      className={`h-5 w-5 shrink-0 transition-colors ${
                        isHighlighted ? 'text-cyan-300/60' : 'text-white/15'
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  {/* Quote Copy */}
                  <blockquote
                    className={`mt-6 text-sm leading-relaxed sm:text-[15px] transition-colors duration-300 ${
                      isHighlighted ? 'text-slate-100' : 'text-slate-400'
                    }`}
                  >
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>

                {/* Reviewer Attribution (Name & City) */}
                <footer className="mt-7 flex items-end justify-between gap-4 border-t border-white/[0.08] pt-5">
                  <div>
                    <p
                      className={`text-sm font-medium transition-colors ${
                        isHighlighted ? 'text-white' : 'text-slate-300'
                      }`}
                    >
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {item.role}
                    </p>
                  </div>
                  <p className="font-mono text-xs text-cyan-300/85 whitespace-nowrap">
                    {item.city}
                  </p>
                </footer>
              </motion.article>
            );
          })}
        </div>

        {/* Centered Left / Right Navigation Arrows */}
        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Previous customer review"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-200 transition-all duration-200 hover:border-cyan-300/65 hover:bg-white/[0.1] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <span
            data-testid="reviews-active-counter"
            className="min-w-[56px] text-center font-mono text-xs text-slate-400 tabular-nums"
          >
            {String(activeIndex + 1).padStart(2, '0')} /{' '}
            {String(LUXURY_BUYER_REVIEWS.length).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Next customer review"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-200 transition-all duration-200 hover:border-cyan-300/65 hover:bg-white/[0.1] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
