import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Product } from '../../data/products';
import {
  selectFeaturedOffers,
  stepOfferIndex,
} from '../../utils/featuredOfferLogic';
import { formatShopRs } from '../../utils/shopLogic';
import { buildProductImageAltText } from '../../utils/seoLogic';
import {
  CHRISTMAS_SALE_CONFIG,
  ENABLE_CHRISTMAS_SALE,
} from '../../config/seasonal';
import { EASE_CINEMATIC, SPRING_SNAPPY } from '../MotionPrimitives';

interface FeaturedOfferHeroProps {
  products: Product[];
  isLoading?: boolean;
  onInspectProduct: (product: Product) => void;
}

const AUTO_ROTATE_INTERVAL_MS = 6500;

export function FeaturedOfferHero({
  products,
  isLoading = false,
  onInspectProduct,
}: FeaturedOfferHeroProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const offers = useMemo(() => selectFeaturedOffers(products, 3), [products]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Keep index valid whenever live Shopify offers refresh
  useEffect(() => {
    setActiveIndex((prev) => (offers.length > 0 ? prev % offers.length : 0));
  }, [offers.length]);

  // Smooth auto-rotation across up to 3 featured offers (respecting reduced motion & hover/focus)
  useEffect(() => {
    if (offers.length <= 1 || prefersReducedMotion || isPaused) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => stepOfferIndex(prev, offers.length, 1));
    }, AUTO_ROTATE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [offers.length, prefersReducedMotion, isPaused]);

  const activeOffer = offers[activeIndex] ?? offers[0] ?? null;

  return (
    <header
      data-testid="shop-featured-offer-hero"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#000000] via-[#03070B] to-[#05080F] pt-20 pb-4 sm:pt-22 sm:pb-5 lg:pt-[90px] lg:pb-5"
    >
      {/* Ambient obsidian cyan-teal radial backdrop glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute left-1/2 -top-24 h-[340px] w-[820px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0, 212, 255, 0.14) 0%, rgba(19, 181, 196, 0.08) 46%, rgba(5, 8, 15, 0) 76%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {isLoading && !activeOffer ? (
          /* Loading Skeleton matching compact split banner height */
          <div
            data-testid="featured-offer-skeleton"
            aria-label="Loading featured EZVIZ offer"
            className="relative overflow-hidden rounded-[26px] border border-[#13b5c4]/20 bg-gradient-to-br from-[#020509] via-[#050A0E] to-[#04090F] p-6 sm:p-8 lg:min-h-[316px]"
          >
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <div className="flex gap-2">
                  <div className="h-6 w-28 animate-pulse rounded-full bg-cyan-400/15" />
                  <div className="h-6 w-20 animate-pulse rounded-full bg-white/[0.08]" />
                </div>
                <div className="space-y-2">
                  <div className="h-9 w-3/4 animate-pulse rounded-lg bg-white/[0.08]" />
                  <div className="h-8 w-1/2 animate-pulse rounded-lg bg-white/[0.05]" />
                </div>
                <div className="h-4 w-5/6 animate-pulse rounded bg-white/[0.05]" />
                <div className="h-9 w-56 animate-pulse rounded-full bg-white/[0.07]" />
              </div>
              <div className="flex items-center justify-center lg:col-span-5">
                <div className="h-48 w-48 animate-pulse rounded-full bg-cyan-400/[0.07]" />
              </div>
            </div>
          </div>
        ) : activeOffer ? (
          <div
            data-testid="featured-offer-card"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocusCapture={() => setIsPaused(true)}
            onBlurCapture={() => setIsPaused(false)}
            className={`relative overflow-hidden rounded-[26px] border bg-gradient-to-br from-[#000000]/96 via-[#04090E]/94 to-[#050A0E]/96 backdrop-blur-2xl ${
              ENABLE_CHRISTMAS_SALE && activeOffer.isDiscounted
                ? 'border-[#F3D19E]/30 shadow-[0_28px_72px_-26px_rgba(0,0,0,0.94),0_0_48px_-22px_rgba(180,24,45,0.34),inset_0_1px_0_rgba(246,214,158,0.2)]'
                : 'border-[#13b5c4]/25 shadow-[0_28px_72px_-26px_rgba(0,0,0,0.94),0_0_48px_-22px_rgba(0,212,255,0.22),inset_0_1px_0_rgba(165,243,252,0.16)]'
            }`}
          >
            {/* Soft cyan-teal radial ambient glows inside the card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <div
                className="absolute -left-24 -top-24 h-[280px] w-[380px] rounded-full blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle at center, rgba(0, 212, 255, 0.14) 0%, rgba(19, 181, 196, 0.05) 55%, transparent 78%)',
                }}
              />
              <div
                className="absolute right-[4%] top-1/2 h-[280px] w-[340px] -translate-y-1/2 rounded-full blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle at center, rgba(0, 212, 255, 0.24) 0%, rgba(19, 181, 196, 0.11) 48%, transparent 76%)',
                }}
              />
              {/* Subtle top cyan glass highlight hairline */}
              <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#00d4ff]/45 to-transparent" />
            </div>

            {/* Faint giant editorial serif watermark ("Offer") behind content */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
            >
              <span className="hero-serif-metallic translate-y-1 text-center font-light leading-none tracking-[0.02em] opacity-[0.13] text-[clamp(5.5rem,16vw,13.5rem)]">
                Offer
              </span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeOffer.product.id}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, y: -8, transition: { duration: 0.22 } }
                }
                transition={{ duration: 0.42, ease: EASE_CINEMATIC }}
                className="relative z-10 grid grid-cols-1 items-center gap-6 px-5 py-6 sm:px-8 sm:py-7 lg:min-h-[312px] lg:grid-cols-12 lg:gap-8 lg:px-10 lg:py-6"
              >
                {/* LEFT SIDE: Offer Details, Two-Tone Serif Title, Live LKR Pricing & CTA */}
                <div className="flex flex-col justify-center lg:col-span-7">
                  {/* Top Badges Row */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    {ENABLE_CHRISTMAS_SALE && activeOffer.isDiscounted ? (
                      <span
                        data-testid="featured-offer-eyebrow"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D08A]/50 bg-gradient-to-r from-[#8F1222] to-[#B4182D] px-3 py-1 text-[11px] font-semibold tracking-[0.04em] text-white shadow-[0_0_22px_-4px_rgba(180,24,45,0.75)]"
                      >
                        {CHRISTMAS_SALE_CONFIG.dealBadgeLabel}
                      </span>
                    ) : (
                      <span
                        data-testid="featured-offer-eyebrow"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#00d4ff]/45 bg-[#00d4ff]/12 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7ae9ff] shadow-[0_0_20px_-4px_rgba(0,212,255,0.55)]"
                      >
                        FEATURED OFFER
                      </span>
                    )}

                    {activeOffer.isDiscounted && activeOffer.savingsPercent ? (
                      <span
                        data-testid="featured-offer-savings"
                        className="text-xs font-semibold tracking-[0.02em] text-emerald-300 tabular-nums"
                      >
                        Save {activeOffer.savingsPercent}%
                        {activeOffer.savingsAmount > 0
                          ? ` (${formatShopRs(activeOffer.savingsAmount)})`
                          : ''}
                      </span>
                    ) : (
                      <span
                        data-testid="featured-offer-savings"
                        className="text-xs font-medium text-slate-300"
                      >
                        Flagship Pick
                      </span>
                    )}

                    {ENABLE_CHRISTMAS_SALE && activeOffer.isDiscounted ? (
                      <span className="text-xs text-[#F5D08A]/90">
                        · {CHRISTMAS_SALE_CONFIG.shortValidityLabel}
                      </span>
                    ) : null}
                  </div>

                  {/* Two-Tone High-Contrast Editorial Serif Product Title */}
                  <h1
                    id="shop-collection-heading"
                    data-testid="featured-offer-title"
                    className="mt-2.5 font-serif-editorial text-3xl font-light leading-[1.06] tracking-[-0.02em] sm:text-4xl lg:text-[42px]"
                  >
                    <span className="text-white">
                      {activeOffer.titleParts.primary}
                    </span>
                    {activeOffer.titleParts.secondary ? (
                      <>
                        {' '}
                        <span className="text-slate-400/80">
                          {activeOffer.titleParts.secondary}
                        </span>
                      </>
                    ) : null}
                  </h1>

                  {/* Concise 1–2 Line Description Excerpt */}
                  <p className="mt-2 line-clamp-2 max-w-xl text-xs leading-relaxed text-slate-300/85 sm:text-[13.5px]">
                    {activeOffer.excerpt}
                  </p>

                  {/* Dynamic LKR Pricing Block + KOKO Installment Glass Pill */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-x-3.5 gap-y-2">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span
                        data-testid="featured-offer-price"
                        className="text-2xl font-semibold tracking-tight text-white tabular-nums sm:text-[28px]"
                      >
                        {formatShopRs(activeOffer.price)}
                      </span>
                      {activeOffer.compareAtPrice ? (
                        <span
                          data-testid="featured-offer-compare-price"
                          className="text-sm font-medium text-slate-400 line-through tabular-nums sm:text-[15px]"
                        >
                          {formatShopRs(activeOffer.compareAtPrice)}
                        </span>
                      ) : null}
                    </div>

                    {activeOffer.kokoInstallmentLkr > 0 ? (
                      <div
                        data-testid="featured-offer-koko"
                        className="inline-flex cursor-default select-none flex-wrap items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-slate-300 backdrop-blur-md"
                      >
                        <span>
                          or 3 ×{' '}
                          <span className="font-medium text-white tabular-nums">
                            {activeOffer.kokoInstallmentFormatted}
                          </span>{' '}
                          with
                        </span>
                        <img
                          src="/images/koko-logo.png"
                          alt="KOKO"
                          className="inline-block h-[14px] w-auto object-contain align-middle drop-shadow-[0_0_2px_rgba(255,255,255,0.18)]"
                        />
                        <span className="text-[10.5px] text-slate-400">
                          (incl. 12% Koko fee)
                        </span>
                      </div>
                    ) : null}
                  </div>

                  {/* Compact CTA Row + Warranty & Showroom Note (Zero COD) */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2.5">
                    <motion.button
                      type="button"
                      data-testid="featured-offer-cta"
                      onClick={() => onInspectProduct(activeOffer.product)}
                      whileTap={
                        prefersReducedMotion ? undefined : { scale: 0.97 }
                      }
                      transition={SPRING_SNAPPY}
                      className="group inline-flex items-center gap-3 rounded-full border border-[#00d4ff]/45 bg-white/[0.08] py-1.5 pl-5 pr-1.5 text-xs font-medium tracking-[0.02em] text-white shadow-[0_12px_32px_-12px_rgba(0,212,255,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl transition-all duration-200 hover:border-[#00d4ff]/80 hover:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                    >
                      <span>View Offer</span>
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#05080F] transition-transform duration-200 group-hover:scale-105">
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </motion.button>

                    <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                      <ShieldCheck
                        className="h-3.5 w-3.5 shrink-0 text-[#13b5c4]"
                        aria-hidden="true"
                      />
                      <span>2-Year EZVIZ Warranty · Nugegoda Pickup</span>
                    </p>
                  </div>
                </div>

                {/* RIGHT SIDE: Real Shopify Product Image Elevated Over Cyan Radial Glow */}
                <div className="flex items-center justify-center lg:col-span-5 lg:justify-end">
                  <button
                    type="button"
                    onClick={() => onInspectProduct(activeOffer.product)}
                    aria-label={`View ${activeOffer.product.name} offer details`}
                    className="group/visual relative flex h-[200px] w-full max-w-[300px] items-center justify-center rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300 sm:h-[225px] lg:h-[250px] lg:max-w-[320px]"
                  >
                    {/* Elevated studio cyan halo under hardware */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-4 rounded-full blur-2xl transition-opacity duration-500 group-hover/visual:opacity-100"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 54%, rgba(0, 212, 255, 0.28) 0%, rgba(19, 181, 196, 0.12) 48%, transparent 74%)',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 left-1/2 h-4 w-44 -translate-x-1/2 rounded-full bg-black/75 blur-xl"
                    />

                    {activeOffer.product.image &&
                    !failedImages[activeOffer.product.id] ? (
                      <img
                        src={activeOffer.product.image}
                        alt={buildProductImageAltText({
                          title: activeOffer.product.name,
                          category: activeOffer.product.category,
                          viewIndex: 0,
                        })}
                        referrerPolicy="no-referrer"
                        loading="eager"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [activeOffer.product.id]: true,
                          }))
                        }
                        className="relative z-10 max-h-full max-w-full object-contain p-2 select-none drop-shadow-[0_26px_42px_rgba(0,0,0,0.92)] drop-shadow-[0_0_24px_rgba(0,212,255,0.2)] transition-transform duration-500 ease-out group-hover/visual:scale-[1.06]"
                      />
                    ) : (
                      <div className="relative z-10 flex h-36 w-36 flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03]">
                        <ShieldCheck
                          className="h-9 w-9 text-[#00d4ff]/80"
                          aria-hidden="true"
                        />
                        <span className="font-mono text-[10px] tracking-[0.14em] text-slate-400">
                          {activeOffer.product.sku}
                        </span>
                      </div>
                    )}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Minimal Cyan Dot Indicators for Multi-Offer Auto-Rotating Carousel */}
            {offers.length > 1 ? (
              <div
                role="tablist"
                aria-label="Featured offers"
                data-testid="featured-offer-dots"
                className="relative z-20 flex items-center justify-center gap-2 pb-3.5 pt-0.5 lg:pb-3"
              >
                {offers.map((offer, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={offer.product.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show featured offer ${idx + 1} of ${offers.length}: ${offer.product.name}`}
                      data-testid={`featured-offer-dot-${idx}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                        isActive
                          ? 'w-6 bg-[#00d4ff] shadow-[0_0_12px_rgba(0,212,255,0.85)]'
                          : 'w-1.5 bg-white/25 hover:bg-white/50'
                      }`}
                    />
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : (
          /* Visually hidden heading fallback if catalog is completely empty */
          <h1 id="shop-collection-heading" className="sr-only">
            EZVIZ Sri Lanka Smart Security Catalog
          </h1>
        )}
      </div>

      {/* Seamless atmospheric bottom blend into the category filter bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-b from-transparent to-[#05080F]"
      />
    </header>
  );
}
