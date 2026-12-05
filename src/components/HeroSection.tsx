import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ShieldCheck, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../data/products';

/**
 * Fallback editorial studio artwork displayed when the live Shopify catalog is loading or awaiting connection.
 */
export const HERO_CAMERA_IMAGE_URL =
  '/src/assets/images/official/h8c-pro-4k.png';

const HERO_EDITORIAL_WORD = 'Protected';

const REVIEWER_AVATARS = [
  {
    src: '/src/assets/images/customer_avatar_one_1796372201062.jpg',
    alt: 'Verified EZVIZ homeowner customer in Nugegoda',
  },
  {
    src: '/src/assets/images/customer_avatar_two_1796372201697.jpg',
    alt: 'Verified EZVIZ architect client in Colombo',
  },
  {
    src: '/src/assets/images/customer_avatar_three_1796372202367.jpg',
    alt: 'Verified EZVIZ business owner customer in Sri Lanka',
  },
] as const;

const CINEMATIC_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function formatRs(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-LK')}`;
}

interface HeroSectionProps {
  products: Product[];
  isLoading?: boolean;
  onExploreProducts: () => void;
  onWhatsAppInquiry: () => void;
  onInspectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function HeroSection({
  products,
  isLoading = false,
  onExploreProducts,
  onInspectProduct,
  onQuickAdd,
}: HeroSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [hotspotFocused, setHotspotFocused] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const heroProduct = useMemo<Product | null>(() => {
    if (products.length === 0) return null;
    return (
      products.find((p) => p.inStock && p.isBestSeller && p.basePrice > 0) ??
      products.find((p) => p.inStock && p.basePrice > 0) ??
      products[0]
    );
  }, [products]);

  const heroDisplayImage = heroProduct?.image || HERO_CAMERA_IMAGE_URL;

  useEffect(() => {
    setHeroImgError(false);
  }, [heroDisplayImage]);

  const handleScrollToReviews = () => {
    const el = document.getElementById('reviews');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      aria-label="Storefront hero"
      className="relative w-full overflow-hidden bg-[#05080F] text-white"
    >
      {/* 1. BACKGROUND & AMBIENT CORNER LIGHTING */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Top-left ambient cyan/blue studio glow */}
        <div
          className="absolute -left-32 -top-36 h-[560px] w-[620px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(34, 211, 238, 0.18) 0%, rgba(14, 116, 144, 0.08) 42%, transparent 72%)',
          }}
        />
        {/* Top-right ambient cobalt/cyan studio glow */}
        <div
          className="absolute -right-28 -top-32 h-[540px] w-[600px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(59, 130, 246, 0.2) 0%, rgba(56, 189, 248, 0.08) 44%, transparent 72%)',
          }}
        />
        {/* Subtle center vertical atmospheric shaft behind camera */}
        <div
          className="absolute left-1/2 top-[44%] h-[460px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.18) 0%, rgba(37, 99, 235, 0.07) 48%, transparent 74%)',
          }}
        />
        {/* Delicate dark film-like top vignette for transparent navbar crispness */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#03050A]/70 to-transparent" />
      </div>

      {/* MAIN STUDIO SHOWCASE STAGE */}
      <div className="relative z-10 mx-auto flex min-h-[760px] max-w-[1200px] flex-col justify-between px-4 pb-16 pt-24 sm:px-6 lg:min-h-[840px] lg:px-8 lg:pb-14 lg:pt-28">
        {/* UNIFIED LAYERED STAGE (Typography + Floating Camera + Hotspot + Curved Connector + Floating Card + Social Proof) */}
        <div className="relative mx-auto flex w-full max-w-[1160px] flex-1 flex-col items-center justify-center lg:my-auto lg:block lg:flex-none lg:h-[620px]">
          {/* Shared mobile/tablet wrapper so giant serif sits vertically behind camera; lg:contents restores exact desktop stage */}
          <div className="relative flex w-full items-center justify-center py-4 lg:contents">
            {/* LAYER 1 (BACK): MASSIVE THIN-STROKE EDITORIAL SERIF HEADLINE */}
            <div className="pointer-events-none select-none absolute inset-x-0 top-[44%] z-10 flex w-full -translate-y-1/2 items-center justify-center lg:top-[136px] lg:translate-y-0">
              <motion.h1
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 28, scale: 0.97 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.95, delay: 0.06, ease: CINEMATIC_EASE }}
                className="hero-serif-metallic text-center font-light leading-[0.88] tracking-[-0.03em] text-[clamp(4.3rem,20vw,7.5rem)] lg:text-[clamp(8.5rem,16.5vw,15.5rem)]"
              >
                {HERO_EDITORIAL_WORD}
              </motion.h1>
            </div>

            {/* LAYER 2 (FOREGROUND): FLOATING STUDIO CAMERA PNG OVERLAPPING GIANT SERIF */}
            <div className="relative z-20 flex items-center justify-center lg:absolute lg:left-1/2 lg:top-[52px] lg:-translate-x-1/2">
              {/* Soft cyan/blue studio aura hugging the camera silhouette */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[260px] w-[260px] sm:h-[340px] sm:w-[340px] rounded-full blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(56, 189, 248, 0.24) 0%, rgba(37, 99, 235, 0.1) 48%, transparent 72%)',
                }}
              />

              {/* Entrance rise from bottom */}
              <motion.div
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 54, scale: 0.94 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.98, delay: 0.2, ease: CINEMATIC_EASE }}
                className="relative"
              >
                {/* Continuous subtle studio floating levitation */}
                <motion.div
                  animate={
                    prefersReducedMotion ? undefined : { y: [0, -10, 0] }
                  }
                  transition={{
                    duration: 5.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="relative h-[290px] w-[290px] sm:h-[370px] sm:w-[370px] lg:h-[430px] lg:w-[430px] flex items-center justify-center"
                >
                  {!heroImgError ? (
                    <img
                      src={heroDisplayImage}
                      alt={
                        heroProduct
                          ? `${heroProduct.name} studio showcase`
                          : 'EZVIZ Smart Wi-Fi Security Camera studio showcase'
                      }
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="h-full w-full object-contain select-none drop-shadow-[0_34px_52px_rgba(0,0,0,0.88)] drop-shadow-[0_0_38px_rgba(56,189,248,0.18)]"
                    />
                  ) : (
                    <div className="flex h-64 w-64 flex-col items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-center">
                      <ShieldCheck
                        className="h-12 w-12 text-sky-400"
                        aria-hidden="true"
                      />
                      <p className="mt-3 text-sm font-medium text-slate-200">
                        EZVIZ Smart Wi-Fi Camera
                      </p>
                    </div>
                  )}

                  {/* Mobile/Tablet interactive hotspot dot anchored directly over lens */}
                  <motion.button
                    type="button"
                    onClick={() => {
                      setHotspotFocused((prev) => !prev);
                      if (heroProduct) {
                        onInspectProduct(heroProduct);
                      } else {
                        onExploreProducts();
                      }
                    }}
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, scale: 0.5 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.72,
                      ease: CINEMATIC_EASE,
                    }}
                    aria-label="Inspect featured EZVIZ camera specifications"
                    className="lg:hidden absolute left-[26%] top-[61%] z-30 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                  >
                    <span
                      aria-hidden="true"
                      className="hero-hotspot-ring absolute h-4 w-4 rounded-full border border-cyan-300/80 bg-cyan-300/20"
                    />
                    <span
                      aria-hidden="true"
                      className="relative h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_14px_rgba(56,189,248,0.95)] ring-2 ring-cyan-300/60"
                    />
                  </motion.button>
                </motion.div>

                {/* Soft grounded studio floor shadow ellipse beneath floating camera */}
                <div
                  aria-hidden="true"
                  className="mx-auto mt-1 h-5 w-44 sm:w-56 rounded-full bg-black/75 blur-xl"
                />
              </motion.div>
            </div>
          </div>

          {/* LAYER 3 (DESKTOP): INTERACTIVE HOTSPOT + SLEEK CURVED DOTTED SVG CONNECTOR */}
          <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-0 lg:z-30">
            {/* Curved dotted SVG line connecting camera lens hotspot (474, 315) -> glass card left border (824, 530) */}
            <svg
              viewBox="0 0 1160 620"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="h-full w-full"
            >
              <defs>
                <linearGradient
                  id="heroConnectorGrad"
                  x1="474"
                  y1="315"
                  x2="824"
                  y2="530"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#E0F2FE" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.48" />
                </linearGradient>
                {/* SVG mask animates draw-in without overriding the dotted strokeDasharray */}
                <mask
                  id="heroConnectorRevealMask"
                  maskUnits="userSpaceOnUse"
                  x="0"
                  y="0"
                  width="1160"
                  height="620"
                >
                  <motion.path
                    d="M 474 315 C 578 318, 650 530, 824 530"
                    stroke="#FFFFFF"
                    strokeWidth="12"
                    strokeLinecap="round"
                    fill="none"
                    initial={
                      prefersReducedMotion
                        ? { pathLength: 1 }
                        : { pathLength: 0 }
                    }
                    animate={{ pathLength: 1 }}
                    transition={{
                      duration: 0.9,
                      delay: 0.72,
                      ease: CINEMATIC_EASE,
                    }}
                  />
                </mask>
              </defs>
              <path
                d="M 474 315 C 578 318, 650 530, 824 530"
                stroke="url(#heroConnectorGrad)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="1.5 8"
                mask="url(#heroConnectorRevealMask)"
              />
              {/* Terminal anchor dot where dotted line meets glass card left border */}
              <motion.circle
                cx="824"
                cy="530"
                r="3.2"
                fill="#67E8F9"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 0.9 }}
                transition={{ duration: 0.35, delay: 1.35 }}
              />
            </svg>

            {/* Desktop pulsing white/cyan circular hotspot dot on camera optical lens */}
            <motion.button
              type="button"
              data-testid="hero-camera-hotspot"
              onClick={() => setHotspotFocused((prev) => !prev)}
              onMouseEnter={() => setHotspotFocused(true)}
              onMouseLeave={() => setHotspotFocused(false)}
              initial={
                prefersReducedMotion ? false : { opacity: 0, scale: 0.4 }
              }
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.62, ease: CINEMATIC_EASE }}
              aria-label="Highlight EZVIZ 2K+ Smart Pan & Tilt product details"
              aria-pressed={hotspotFocused}
              style={{ left: '40.86%', top: '50.81%' }}
              className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              <span
                aria-hidden="true"
                className="hero-hotspot-ring absolute h-5 w-5 rounded-full border border-cyan-300/85 bg-cyan-300/20"
              />
              <span
                aria-hidden="true"
                className="absolute h-5 w-5 rounded-full bg-cyan-400/20"
              />
              <span
                aria-hidden="true"
                className="relative h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_16px_rgba(103,232,249,0.98)] ring-2 ring-cyan-200/70 transition-transform duration-200 hover:scale-125"
              />
            </motion.button>
          </div>

          {/* BOTTOM CORNER FLOATING ELEMENTS (Desktop: bottom-left & bottom-right | Mobile: clean stack below) */}
          <div className="relative z-30 mt-6 flex w-full flex-col gap-5 sm:flex-row sm:items-end sm:justify-between lg:mt-0 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-5">
            {/* 5. SOCIAL PROOF BADGE (BOTTOM LEFT) */}
            <motion.button
              type="button"
              onClick={handleScrollToReviews}
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 20 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.78, ease: CINEMATIC_EASE }}
              className="lg:pointer-events-auto group flex items-center gap-3.5 self-start rounded-2xl border border-white/[0.1] bg-[#0B1221]/65 px-4 py-3 text-left backdrop-blur-xl transition-colors duration-300 hover:border-white/20 hover:bg-[#0E172A]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              {/* 3 Overlapping Circular Customer Avatars */}
              <div className="flex -space-x-2.5 shrink-0">
                {REVIEWER_AVATARS.map((avatar) => (
                  <img
                    key={avatar.src}
                    src={avatar.src}
                    alt={avatar.alt}
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-[#05080F] transition-transform duration-300 group-hover:scale-105"
                  />
                ))}
              </div>

              <div className="min-w-0">
                <div
                  className="flex items-center gap-0.5 text-[#FBBF24]"
                  aria-label="5 out of 5 stars"
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-[#FBBF24] text-[#FBBF24]"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="mt-1 text-xs sm:text-[13px] font-medium text-white tracking-[0.01em] whitespace-nowrap">
                  2,500+ Trusted Reviews
                </p>
                <p className="text-[11px] text-slate-400 whitespace-nowrap">
                  Verified Sri Lanka Homes &amp; Offices
                </p>
              </div>
            </motion.button>

            {/* 4. FLOATING DARK GLASSMORPHISM PRODUCT CARD (BOTTOM RIGHT — LIVE SHOPIFY PRODUCT) */}
            <motion.div
              data-testid="hero-floating-product-card"
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.72, delay: 0.84, ease: CINEMATIC_EASE }}
              className={`lg:pointer-events-auto relative w-full sm:w-[336px] rounded-2xl border bg-[#0B1222]/75 p-4 backdrop-blur-2xl transition-all duration-300 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.12)] ${
                hotspotFocused
                  ? 'border-cyan-300/55 shadow-[0_24px_64px_-12px_rgba(34,211,238,0.28),inset_0_1px_0_rgba(255,255,255,0.18)]'
                  : 'border-white/[0.14] hover:border-white/25'
              }`}
            >
              {heroProduct ? (
                <>
                  {/* Circular top-right arrow button (↗) linking to live Shopify product */}
                  <motion.button
                    type="button"
                    data-testid="hero-card-inspect-btn"
                    whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                    onClick={() => onInspectProduct(heroProduct)}
                    aria-label={`View ${heroProduct.name} details`}
                    className="group absolute right-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/18 bg-white/[0.08] text-white transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#05080F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                  >
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </motion.button>

                  <div className="flex items-center gap-3.5 pr-11">
                    {/* Live Shopify product thumbnail */}
                    <button
                      type="button"
                      onClick={() => onInspectProduct(heroProduct)}
                      aria-label={`Inspect ${heroProduct.name}`}
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-b from-white/[0.09] to-white/[0.02] p-1.5 transition-colors hover:border-cyan-300/35"
                    >
                      {heroProduct.image ? (
                        <img
                          src={heroProduct.image}
                          alt={heroProduct.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.65)]"
                        />
                      ) : (
                        <ShieldCheck
                          className="h-7 w-7 text-cyan-300/80"
                          aria-hidden="true"
                        />
                      )}
                    </button>

                    <div className="min-w-0">
                      <p className="truncate font-mono text-[11px] font-medium tracking-[0.04em] text-cyan-300/90">
                        {heroProduct.name}
                      </p>
                      <p className="mt-0.5 font-mono text-lg font-semibold tracking-tight text-white tabular-nums">
                        {heroProduct.basePrice > 0
                          ? formatRs(heroProduct.basePrice)
                          : 'View Pricing'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2.5 border-t border-white/[0.08] pt-2.5">
                    <p className="truncate text-[11.5px] leading-snug text-slate-300/90">
                      {heroProduct.inStock ? 'In Stock — Live Shopify' : 'Currently Sold Out'}
                    </p>
                    {heroProduct.inStock && heroProduct.basePrice > 0 ? (
                      <motion.button
                        type="button"
                        data-testid="hero-card-add-to-cart-btn"
                        whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                        onClick={() => onQuickAdd(heroProduct)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-cyan-300/40 bg-cyan-400/15 px-3 py-1.5 text-[11px] font-medium text-cyan-100 shadow-[0_0_16px_rgba(34,211,238,0.2)] transition-colors hover:border-cyan-200/75 hover:bg-cyan-400/25 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                      >
                        <ShoppingBag className="h-3 w-3" aria-hidden="true" />
                        <span>Add to Cart</span>
                      </motion.button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onInspectProduct(heroProduct)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-cyan-300/60 hover:text-white"
                      >
                        <span>View Model</span>
                      </button>
                    )}
                  </div>
                </>
              ) : (
                /* Clean editorial card while loading or before live Shopify catalog connects */
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] font-medium tracking-[0.06em] text-cyan-300/90 uppercase">
                      {isLoading ? 'Syncing Live Catalog' : 'EZVIZ WiFi Store'}
                    </p>
                    <p className="mt-1 text-sm font-medium text-white">
                      Smart Security Collection
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-slate-400">
                      Live inventory, LKR pricing &amp; instant checkout
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    data-testid="hero-explore-collection-btn"
                    whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                    onClick={onExploreProducts}
                    aria-label="Explore live EZVIZ collection"
                    className="group inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cyan-300/45 bg-cyan-400/14 text-cyan-200 transition-colors hover:border-cyan-200 hover:bg-cyan-300 hover:text-[#05080F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                  >
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </motion.button>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* 1B. SUBTLE DARK GLOSSY WAVE / SILHOUETTE TEXTURE AT BOTTOM EDGE */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[155px] sm:h-[190px] w-full overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="waveBackFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0E1B30" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#05080F" stopOpacity="0.96" />
            </linearGradient>
            <linearGradient id="waveFrontFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0A1324" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#04070D" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="waveGlossRim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
              <stop offset="28%" stopColor="#7DD3FC" stopOpacity="0.22" />
              <stop offset="50%" stopColor="#E0F2FE" stopOpacity="0.34" />
              <stop offset="72%" stopColor="#38BDF8" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Back glossy obsidian swell */}
          <path
            d="M0,124 C260,54 520,162 780,104 C1040,46 1240,130 1440,86 L1440,200 L0,200 Z"
            fill="url(#waveBackFill)"
          />
          {/* Subtle specular rim along back crest */}
          <path
            d="M0,124 C260,54 520,162 780,104 C1040,46 1240,130 1440,86"
            fill="none"
            stroke="url(#waveGlossRim)"
            strokeWidth="1.25"
          />

          {/* Foreground sculpted dark glossy wave grounding the centerpiece */}
          <path
            d="M0,152 C320,98 610,186 920,136 C1160,96 1320,148 1440,122 L1440,200 L0,200 Z"
            fill="url(#waveFrontFill)"
          />
          {/* Delicate silver/cyan edge highlight on foreground crest */}
          <path
            d="M0,152 C320,98 610,186 920,136 C1160,96 1320,148 1440,122"
            fill="none"
            stroke="url(#waveGlossRim)"
            strokeWidth="1"
            opacity="0.7"
          />
        </svg>
        {/* Clean hairline transition into light storefront below */}
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-sky-300/25 to-transparent" />
      </div>
    </section>
  );
}
