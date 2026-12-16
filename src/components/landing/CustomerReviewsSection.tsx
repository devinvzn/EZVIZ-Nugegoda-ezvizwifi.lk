import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { EASE_CINEMATIC, ScrollReveal } from '../MotionPrimitives';
import {
  checkElfsightWidgetAvailable,
  ELFSIGHT_GOOGLE_REVIEWS_CLASS,
  ELFSIGHT_GOOGLE_REVIEWS_WIDGET_ID,
  ElfsightDomLike,
  ensureElfsightScript,
} from '../../utils/elfsightHost';
import {
  getVisibleReviewWindow,
  LUXURY_BUYER_REVIEWS,
  LuxuryBuyerReview,
  stepCircularIndex,
} from '../../utils/landingLogic';

function ReviewerAvatar({
  review,
  sizeClass,
}: {
  review: LuxuryBuyerReview;
  sizeClass: string;
}) {
  const [failed, setFailed] = useState(false);
  const initials = review.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  if (failed || !review.avatarUrl) {
    return (
      <div
        aria-hidden="true"
        className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-xs font-semibold tracking-wider text-slate-200`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={review.avatarUrl}
      alt={`${review.name}, verified EZVIZ customer in ${review.city}`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} shrink-0 rounded-full border border-white/15 object-cover`}
    />
  );
}

function FiveStarRow({ compact = false }: { compact?: boolean }) {
  const iconClass = compact ? 'h-3.5 w-3.5' : 'h-4 w-4';
  return (
    <div
      className="flex items-center gap-0.5 text-amber-400"
      aria-label="5 out of 5 stars"
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`${iconClass} fill-amber-400 text-amber-400`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function CustomerReviewsSection() {
  const [elfsightActive, setElfsightActive] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (typeof document === 'undefined') return;
    let cancelled = false;

    checkElfsightWidgetAvailable(ELFSIGHT_GOOGLE_REVIEWS_WIDGET_ID).then(
      (result) => {
        if (cancelled || !result.available) return;
        setElfsightActive(true);
        ensureElfsightScript(document as unknown as ElfsightDomLike);
      }
    );

    return () => {
      cancelled = true;
    };
  }, []);

  const windowSlice = getVisibleReviewWindow(activeIndex, LUXURY_BUYER_REVIEWS);
  const totalCount = LUXURY_BUYER_REVIEWS.length;
  const formattedCurrent = String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(totalCount).padStart(2, '0');

  const handlePrev = () => {
    setActiveIndex((prev) => stepCircularIndex(prev, -1, totalCount));
  };

  const handleNext = () => {
    setActiveIndex((prev) => stepCircularIndex(prev, 1, totalCount));
  };

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative w-full overflow-hidden bg-[#05080F] py-24 sm:py-28 lg:py-32 text-white scroll-mt-20"
    >
      {/* Subtle central cyan atmosphere behind reviews */}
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
            Verified Google Reviews from homeowners, architects, and businesses
            securing their properties across Sri Lanka with EZVIZ Wi-Fi cameras.
          </p>

          {!elfsightActive && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-slate-300">
              <FiveStarRow compact />
              <span className="font-semibold tabular-nums text-white">5.0</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span>20+ Verified Sri Lanka Reviews</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-slate-400">EZVIZ WiFi Nugegoda</span>
            </div>
          )}
        </ScrollReveal>

        {elfsightActive ? (
          /* Live Elfsight Google Reviews Widget (rendered automatically when widget quota is active) */
          <div
            data-testid="elfsight-google-reviews-container"
            className="mx-auto mt-12 flex w-full max-w-[1140px] justify-center"
          >
            <div
              className={`${ELFSIGHT_GOOGLE_REVIEWS_CLASS} w-full`}
              data-elfsight-app-lazy
            />
          </div>
        ) : windowSlice ? (
          /* Resilient native dark-luxury customer reviews carousel fallback */
          <>
            <div
              data-testid="customer-reviews-carousel"
              className="mx-auto mt-12 grid max-w-[1140px] grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6"
            >
              {/* Left Neighbor Preview (Desktop only) */}
              <button
                type="button"
                onClick={() => setActiveIndex(windowSlice.left.index)}
                aria-label={`Read review by ${windowSlice.left.item.name}`}
                className="group hidden flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 text-left opacity-65 transition-all duration-200 hover:border-white/[0.16] hover:bg-white/[0.04] hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 lg:col-span-3 lg:flex"
              >
                <div>
                  <FiveStarRow compact />
                  <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-slate-300">
                    “{windowSlice.left.item.quote}”
                  </p>
                </div>
                <div className="mt-6 flex items-center gap-3 border-t border-white/[0.07] pt-4">
                  <ReviewerAvatar
                    review={windowSlice.left.item}
                    sizeClass="h-9 w-9"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {windowSlice.left.item.name}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {windowSlice.left.item.city} ·{' '}
                      {windowSlice.left.item.modelName}
                    </p>
                  </div>
                </div>
              </button>

              {/* Active Center Featured Review */}
              <div className="lg:col-span-6">
                <AnimatePresence mode="wait">
                  <motion.article
                    key={windowSlice.center.item.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion ? undefined : { opacity: 0, y: -6 }
                    }
                    transition={{ duration: 0.22, ease: EASE_CINEMATIC }}
                    className="flex h-full flex-col justify-between rounded-2xl border border-white/[0.12] bg-[#0B111E] p-7 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] sm:p-9"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4">
                        <FiveStarRow />
                        <Quote
                          className="h-5 w-5 text-cyan-400/50"
                          aria-hidden="true"
                        />
                      </div>
                      <blockquote className="mt-6 text-base leading-relaxed text-slate-100 sm:text-lg sm:leading-[1.7]">
                        “{windowSlice.center.item.quote}”
                      </blockquote>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <ReviewerAvatar
                          review={windowSlice.center.item}
                          sizeClass="h-11 w-11"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {windowSlice.center.item.name}
                          </p>
                          <p className="truncate text-xs text-slate-400">
                            {windowSlice.center.item.role}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs font-medium text-cyan-300/90">
                        {windowSlice.center.item.modelName}
                      </p>
                    </div>
                  </motion.article>
                </AnimatePresence>
              </div>

              {/* Right Neighbor Preview (Desktop only) */}
              <button
                type="button"
                onClick={() => setActiveIndex(windowSlice.right.index)}
                aria-label={`Read review by ${windowSlice.right.item.name}`}
                className="group hidden flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 text-left opacity-65 transition-all duration-200 hover:border-white/[0.16] hover:bg-white/[0.04] hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 lg:col-span-3 lg:flex"
              >
                <div>
                  <FiveStarRow compact />
                  <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-slate-300">
                    “{windowSlice.right.item.quote}”
                  </p>
                </div>
                <div className="mt-6 flex items-center gap-3 border-t border-white/[0.07] pt-4">
                  <ReviewerAvatar
                    review={windowSlice.right.item}
                    sizeClass="h-9 w-9"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {windowSlice.right.item.name}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {windowSlice.right.item.city} ·{' '}
                      {windowSlice.right.item.modelName}
                    </p>
                  </div>
                </div>
              </button>
            </div>

            {/* Carousel Navigation Controls */}
            <div className="mx-auto mt-8 flex max-w-[1140px] items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous customer review"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-slate-200 transition-colors hover:border-white/30 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next customer review"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-slate-200 transition-colors hover:border-white/30 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="ml-2 text-xs font-medium tabular-nums text-slate-400">
                  {formattedCurrent} / {formattedTotal}
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Select customer review"
                className="flex items-center gap-2"
              >
                {LUXURY_BUYER_REVIEWS.map((item, idx) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-label={`Show review from ${item.name} in ${item.city}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-2 rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                        isSelected
                          ? 'w-7 bg-cyan-400'
                          : 'w-2 bg-white/25 hover:bg-white/45'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
