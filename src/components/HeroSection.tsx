import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShieldCheck,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { Product } from '../data/products';
import {
  CHRISTMAS_SALE_CONFIG,
  ENABLE_CHRISTMAS_SALE,
} from '../config/seasonal';
import {
  ChristmasCountdownState,
  computeChristmasCountdown,
} from '../utils/christmasSaleLogic';
import {
  computeHeroProgressRatio,
  getHeroPriceDisplayState,
  HERO_AUTOPLAY_INTERVAL_MS,
  HeroCameraSlide,
  resolveHeroSlide,
  stepHeroSlideIndex,
} from '../utils/heroShowcaseLogic';
import { buildProductImageAltText } from '../utils/seoLogic';
import h9cDual3kImg from '../assets/images/official/h9c-dual-3k.png';
import h8cPro2kImg from '../assets/images/official/h8c-pro-2k.png';
import h6cProImg from '../assets/images/official/h6c-pro.png';
import hb8Lite4gImg from '../assets/images/official/hb8-lite-4g.png';
import customerAvatarOneImg from '../assets/images/customer_avatar_one_1796372201062.jpg';
import customerAvatarTwoImg from '../assets/images/customer_avatar_two_1796372201697.jpg';
import customerAvatarThreeImg from '../assets/images/customer_avatar_three_1796372202367.jpg';

/**
 * Curated flagship EZVIZ cameras featured in the rotating Hero showcase.
 * Easily editable: swap transparent PNG imports, words, taglines, handles, or accent tints here.
 * Live LKR prices, stock status, and PDP links automatically sync when a matching Shopify product exists.
 */
export const HERO_CAMERAS: HeroCameraSlide[] = [
  {
    id: 'ezviz-h9c-pro-3k',
    word: 'Protected',
    model: 'EZVIZ H9c Pro 3K',
    tagline: 'Dual-Lens 360° Smart Outdoor Security',
    fallbackPrice: 24500,
    image: h9cDual3kImg,
    handle: 'h9c-3mp-3mp',
    matchKeywords: ['h9c pro 3k', 'h9c 3mp', 'h9c dual 3k', 'h9c 3k', 'h9c'],
    hotspotPosition: {
      desktopLeft: '46.3%',
      desktopTop: '52.0%',
      mobileLeft: '41%',
      mobileTop: '62%',
    },
    accent: {
      id: 'cyan',
      topLeftGlow:
        'radial-gradient(circle, rgba(34, 211, 238, 0.2) 0%, rgba(14, 116, 144, 0.09) 42%, transparent 72%)',
      topRightGlow:
        'radial-gradient(circle, rgba(56, 189, 248, 0.2) 0%, rgba(37, 99, 235, 0.08) 44%, transparent 72%)',
      centerAura:
        'radial-gradient(circle, rgba(34, 211, 238, 0.25) 0%, rgba(14, 165, 233, 0.1) 48%, transparent 72%)',
      connectorStart: '#67E8F9',
      connectorMid: '#E0F2FE',
      ringBorder: 'rgba(103, 232, 249, 0.85)',
      ringGlow: 'rgba(34, 211, 238, 0.95)',
      progressFill: 'linear-gradient(90deg, #06B6D4 0%, #67E8F9 100%)',
      progressGlow: 'rgba(34, 211, 238, 0.72)',
      labelText: '#67E8F9',
    },
  },
  {
    id: 'ezviz-h8c-pro-2k',
    word: 'Clarity',
    model: 'EZVIZ H8c Pro 2K+',
    tagline: 'Motorized Pan & Tilt Color Night Vision',
    fallbackPrice: 18900,
    image: h8cPro2kImg,
    handle: 'h8c-pro-3mp',
    matchKeywords: ['h8c pro 2k', 'h8c pro 3mp', 'h8c pro 5mp', 'h8c pro', 'h8c'],
    hotspotPosition: {
      desktopLeft: '50.0%',
      desktopTop: '48.2%',
      mobileLeft: '50%',
      mobileTop: '56%',
    },
    accent: {
      id: 'ice-blue',
      topLeftGlow:
        'radial-gradient(circle, rgba(59, 130, 246, 0.22) 0%, rgba(30, 64, 175, 0.09) 44%, transparent 72%)',
      topRightGlow:
        'radial-gradient(circle, rgba(96, 165, 250, 0.22) 0%, rgba(56, 189, 248, 0.08) 44%, transparent 72%)',
      centerAura:
        'radial-gradient(circle, rgba(96, 165, 250, 0.24) 0%, rgba(37, 99, 235, 0.1) 48%, transparent 72%)',
      connectorStart: '#93C5FD',
      connectorMid: '#DBEAFE',
      ringBorder: 'rgba(147, 197, 253, 0.88)',
      ringGlow: 'rgba(96, 165, 250, 0.95)',
      progressFill: 'linear-gradient(90deg, #3B82F6 0%, #93C5FD 100%)',
      progressGlow: 'rgba(96, 165, 250, 0.72)',
      labelText: '#93C5FD',
    },
  },
  {
    id: 'ezviz-h6c-pro-2k',
    word: 'Vision',
    model: 'EZVIZ H6c Pro 2K+',
    tagline: 'Smart Indoor Patrol & Two-Way Call',
    fallbackPrice: 11500,
    image: h6cProImg,
    handle: 'h6c-pro-3mp',
    matchKeywords: ['h6c pro 2k', 'h6c pro 3mp', 'h6c pro', 'h6c'],
    hotspotPosition: {
      desktopLeft: '46.6%',
      desktopTop: '36.2%',
      mobileLeft: '45%',
      mobileTop: '37%',
    },
    accent: {
      id: 'teal',
      topLeftGlow:
        'radial-gradient(circle, rgba(45, 212, 191, 0.2) 0%, rgba(15, 118, 110, 0.09) 44%, transparent 72%)',
      topRightGlow:
        'radial-gradient(circle, rgba(34, 211, 238, 0.18) 0%, rgba(20, 184, 166, 0.08) 44%, transparent 72%)',
      centerAura:
        'radial-gradient(circle, rgba(45, 212, 191, 0.24) 0%, rgba(13, 148, 136, 0.1) 48%, transparent 72%)',
      connectorStart: '#5EEAD4',
      connectorMid: '#CCFBF1',
      ringBorder: 'rgba(94, 234, 212, 0.88)',
      ringGlow: 'rgba(45, 212, 191, 0.95)',
      progressFill: 'linear-gradient(90deg, #14B8A6 0%, #5EEAD4 100%)',
      progressGlow: 'rgba(45, 212, 191, 0.72)',
      labelText: '#5EEAD4',
    },
  },
  {
    id: 'ezviz-eb8-4g',
    word: 'Freedom',
    model: 'EZVIZ EB8 4G',
    tagline: 'Wire-Free 4G LTE & Solar Battery Camera',
    fallbackPrice: 42000,
    image: hb8Lite4gImg,
    handle: 'hb8c-sp-6mp-4g-wifi',
    matchKeywords: [
      'eb8 4g',
      'eb8',
      'hb8c sp 6mp 4g',
      'hb8c sp 4mp 4g',
      'hb8c',
      'eb3 4g',
      'h9c 5mp 5mp 4g',
      'h8c 5mp 4g',
    ],
    hotspotPosition: {
      desktopLeft: '45.5%',
      desktopTop: '48.6%',
      mobileLeft: '43%',
      mobileTop: '54%',
    },
    accent: {
      id: 'indigo',
      topLeftGlow:
        'radial-gradient(circle, rgba(129, 140, 248, 0.22) 0%, rgba(67, 56, 202, 0.09) 44%, transparent 72%)',
      topRightGlow:
        'radial-gradient(circle, rgba(56, 189, 248, 0.18) 0%, rgba(99, 102, 241, 0.09) 44%, transparent 72%)',
      centerAura:
        'radial-gradient(circle, rgba(129, 140, 248, 0.24) 0%, rgba(56, 189, 248, 0.09) 48%, transparent 72%)',
      connectorStart: '#A5B4FC',
      connectorMid: '#E0E7FF',
      ringBorder: 'rgba(165, 180, 252, 0.88)',
      ringGlow: 'rgba(129, 140, 248, 0.95)',
      progressFill: 'linear-gradient(90deg, #6366F1 0%, #A5B4FC 100%)',
      progressGlow: 'rgba(129, 140, 248, 0.72)',
      labelText: '#A5B4FC',
    },
  },
];

export const HERO_CAMERA_IMAGE_URL = HERO_CAMERAS[0].image;

const REVIEWER_AVATARS = [
  {
    src: customerAvatarOneImg,
    alt: 'Verified EZVIZ homeowner customer in Nugegoda',
  },
  {
    src: customerAvatarTwoImg,
    alt: 'Verified EZVIZ architect client in Colombo',
  },
  {
    src: customerAvatarThreeImg,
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
  isActive?: boolean;
  onExploreProducts: () => void;
  onWhatsAppInquiry: () => void;
  onInspectProduct: (product: Product) => void;
  onNavigateToHandle?: (handleOrId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function HeroSection({
  products,
  isLoading = false,
  isActive = true,
  onExploreProducts,
  onInspectProduct,
  onNavigateToHandle,
  onQuickAdd,
}: HeroSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isKeyboardFocused, setIsKeyboardFocused] = useState(false);
  const [progressRatio, setProgressRatio] = useState(0);
  const [hotspotFocused, setHotspotFocused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [countdown, setCountdown] = useState<ChristmasCountdownState>(() =>
    computeChristmasCountdown(new Date(), ENABLE_CHRISTMAS_SALE)
  );

  useEffect(() => {
    if (!ENABLE_CHRISTMAS_SALE || !isActive) return;
    setCountdown(computeChristmasCountdown(new Date(), ENABLE_CHRISTMAS_SALE));
    const interval = window.setInterval(() => {
      setCountdown(computeChristmasCountdown(new Date(), ENABLE_CHRISTMAS_SALE));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isActive]);

  const isPaused = isHovered || isKeyboardFocused || !isActive;

  const isFocusVisible = (target: EventTarget | null): boolean => {
    if (!(target instanceof Element)) return false;
    try {
      return target.matches(':focus-visible');
    } catch {
      return false;
    }
  };

  const elapsedMsRef = useRef(0);
  const lastFrameTimeRef = useRef<number | null>(null);

  const resolvedSlides = useMemo(
    () => HERO_CAMERAS.map((slide) => resolveHeroSlide(slide, products)),
    [products]
  );

  const current = resolvedSlides[activeIndex] ?? resolvedSlides[0];
  const { slide, matchedProduct } = current;
  const accent = slide.accent;

  const goToSlide = useCallback((nextIndex: number) => {
    const wrapped = stepHeroSlideIndex(nextIndex, 0, HERO_CAMERAS.length);
    elapsedMsRef.current = 0;
    lastFrameTimeRef.current = null;
    setProgressRatio(0);
    setActiveIndex(wrapped);
  }, []);

  const stepSlide = useCallback((delta: number) => {
    elapsedMsRef.current = 0;
    lastFrameTimeRef.current = null;
    setProgressRatio(0);
    setActiveIndex((prev) =>
      stepHeroSlideIndex(prev, delta, HERO_CAMERAS.length)
    );
  }, []);

  // Smooth 6-second auto-rotation loop with seamless pause-on-hover freeze
  useEffect(() => {
    if (isPaused) {
      lastFrameTimeRef.current = null;
      return;
    }

    let rafId = 0;

    const tick = (now: number) => {
      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = now;
      }
      const delta = Math.min(1000, Math.max(0, now - lastFrameTimeRef.current));
      lastFrameTimeRef.current = now;
      elapsedMsRef.current += delta;

      if (elapsedMsRef.current >= HERO_AUTOPLAY_INTERVAL_MS) {
        elapsedMsRef.current = 0;
        setProgressRatio(0);
        setActiveIndex((prev) =>
          stepHeroSlideIndex(prev, 1, HERO_CAMERAS.length)
        );
      } else {
        setProgressRatio(
          computeHeroProgressRatio(
            elapsedMsRef.current,
            HERO_AUTOPLAY_INTERVAL_MS
          )
        );
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameTimeRef.current = null;
    };
  }, [isPaused, activeIndex]);

  const priceDisplayState = getHeroPriceDisplayState({
    isLoading,
    isLiveShopifyPrice: current.isLiveShopifyPrice,
  });

  const activeProductHref = `/products/${encodeURIComponent(current.targetHandle)}`;

  const handleOpenActiveProduct = () => {
    if (matchedProduct) {
      onInspectProduct(matchedProduct);
    } else if (onNavigateToHandle) {
      onNavigateToHandle(current.targetHandle);
    } else {
      onExploreProducts();
    }
  };

  const handleScrollToReviews = () => {
    const el = document.getElementById('reviews');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const imgBroken = Boolean(failedImages[slide.id]);

  const desktopHotspotLeft = slide.hotspotPosition?.desktopLeft ?? '48%';
  const desktopHotspotTop = slide.hotspotPosition?.desktopTop ?? '50%';
  const connectorStartX = Math.round(
    (parseFloat(desktopHotspotLeft) / 100) * 1160
  );
  const connectorStartY = Math.round(
    (parseFloat(desktopHotspotTop) / 100) * 560
  );
  const connectorElbowX = Math.max(connectorStartX + 120, 688);
  const connectorPath = `M ${connectorStartX + 12} ${connectorStartY} L ${connectorElbowX} ${connectorStartY} Q ${connectorElbowX + 38} ${connectorStartY} ${connectorElbowX + 60} ${connectorStartY + 34} L 822 426`;

  return (
    <section
      aria-label="Flagship EZVIZ cameras hero showcase"
      data-testid="hero-rotating-showcase"
      data-active-slide={slide.id}
      data-paused={isPaused ? 'true' : 'false'}
      className="relative w-full overflow-hidden bg-[#05080F] text-white"
    >
      {/* 1. BACKGROUND, DYNAMIC PER-SLIDE LIGHTING & FESTIVE HOLIDAY ACCENTS */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <motion.div
          key={`glow-tl-${accent.id}`}
          initial={{ opacity: 0.45 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: CINEMATIC_EASE }}
          className="absolute -left-32 -top-36 h-[560px] w-[620px] rounded-full blur-3xl"
          style={{ background: accent.topLeftGlow }}
        />
        <motion.div
          key={`glow-tr-${accent.id}`}
          initial={{ opacity: 0.45 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: CINEMATIC_EASE }}
          className="absolute -right-28 -top-32 h-[540px] w-[600px] rounded-full blur-3xl"
          style={{ background: accent.topRightGlow }}
        />
        {ENABLE_CHRISTMAS_SALE ? (
          <>
            {/* Subtle warm festive crimson & champagne-gold atmospheric accents */}
            <div
              className="absolute left-[18%] -top-24 h-[380px] w-[520px] rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(168, 22, 42, 0.24) 0%, rgba(127, 29, 29, 0.08) 52%, transparent 76%)',
              }}
            />
            <div
              className="absolute right-[14%] top-6 h-[320px] w-[440px] rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(245, 208, 138, 0.12) 0%, rgba(16, 185, 129, 0.06) 50%, transparent 76%)',
              }}
            />
          </>
        ) : null}
        <motion.div
          key={`glow-center-${accent.id}`}
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.95, ease: CINEMATIC_EASE }}
          className="absolute left-1/2 top-[50%] h-[460px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ background: accent.centerAura }}
        />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#03050A]/75 to-transparent" />
      </div>

      {/* MAIN STUDIO SHOWCASE STAGE */}
      <div className="relative z-10 mx-auto flex min-h-[760px] max-w-[1200px] flex-col justify-between px-4 pb-16 pt-[82px] sm:px-6 sm:pt-[90px] lg:min-h-[820px] lg:px-8 lg:pb-14 lg:pt-[96px]">
        {/* FESTIVE CHRISTMAS LIMITED TIME SALE HERO BANNER */}
        {ENABLE_CHRISTMAS_SALE ? (
          <motion.div
            data-testid="hero-christmas-banner"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: CINEMATIC_EASE }}
            className="relative z-30 mx-auto mb-3 w-full max-w-[1160px] overflow-hidden rounded-[22px] border border-[#F3D19E]/28 bg-gradient-to-r from-[#1E0810]/90 via-[#0C1220]/88 to-[#0B1917]/90 px-4 py-3.5 shadow-[0_22px_60px_-24px_rgba(148,20,37,0.58),inset_0_1px_0_rgba(246,214,158,0.22)] backdrop-blur-xl sm:px-6 sm:py-4"
          >
            {/* Subtle festive gold-crimson top rim sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#F6D69E]/65 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full bg-[#B91C1C]/20 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 top-1/2 h-36 w-36 -translate-y-1/2 rounded-full bg-emerald-500/12 blur-2xl"
            />

            <div className="relative z-10 flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
              {/* Left: Prominent Holiday Campaign Copy */}
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium tracking-[0.04em] text-[#F5D08A]">
                  <span>{CHRISTMAS_SALE_CONFIG.heroEyebrow}</span>
                  <span aria-hidden="true" className="text-white/30">
                    ·
                  </span>
                  <span className="text-slate-300">
                    {CHRISTMAS_SALE_CONFIG.validityLabel}
                  </span>
                </p>
                <h2
                  data-testid="hero-christmas-headline"
                  className="mt-1 font-serif-editorial text-[21px] font-normal leading-[1.18] tracking-[-0.015em] text-white [text-wrap:balance] sm:text-2xl lg:text-[27px]"
                >
                  {CHRISTMAS_SALE_CONFIG.heroHeadline}
                </h2>
              </div>

              {/* Right: Live Countdown to Dec 25 + Direct Shop CTA */}
              <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-start lg:shrink-0 lg:justify-end">
                <div
                  data-testid="hero-christmas-countdown"
                  aria-label="Time remaining in Christmas Limited Time Sale"
                  className="flex items-center gap-2.5 rounded-xl border border-white/12 bg-black/40 px-3 py-2 backdrop-blur-md"
                >
                  <Clock
                    className="h-3.5 w-3.5 shrink-0 text-[#F5D08A]"
                    aria-hidden="true"
                  />
                  {countdown.isActive ? (
                    <div className="flex items-center gap-1.5 font-mono text-xs text-white tabular-nums sm:text-[13px]">
                      <span className="inline-flex items-baseline gap-0.5">
                        <strong className="font-semibold text-white">
                          {countdown.daysPadded}
                        </strong>
                        <span className="text-[10px] text-[#F5D08A]/90">d</span>
                      </span>
                      <span aria-hidden="true" className="text-white/30">
                        :
                      </span>
                      <span className="inline-flex items-baseline gap-0.5">
                        <strong className="font-semibold text-white">
                          {countdown.hoursPadded}
                        </strong>
                        <span className="text-[10px] text-[#F5D08A]/90">h</span>
                      </span>
                      <span aria-hidden="true" className="text-white/30">
                        :
                      </span>
                      <span className="inline-flex items-baseline gap-0.5">
                        <strong className="font-semibold text-white">
                          {countdown.minutesPadded}
                        </strong>
                        <span className="text-[10px] text-[#F5D08A]/90">m</span>
                      </span>
                      <span aria-hidden="true" className="text-white/30">
                        :
                      </span>
                      <span className="inline-flex items-baseline gap-0.5">
                        <strong className="font-semibold text-white">
                          {countdown.secondsPadded}
                        </strong>
                        <span className="text-[10px] text-[#F5D08A]/90">s</span>
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs font-medium text-[#F5D08A]">
                      {CHRISTMAS_SALE_CONFIG.shortValidityLabel}
                    </span>
                  )}
                </div>

                <motion.button
                  type="button"
                  data-testid="hero-christmas-cta"
                  onClick={onExploreProducts}
                  whileHover={
                    prefersReducedMotion ? undefined : { scale: 1.02 }
                  }
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#F5D08A]/45 bg-gradient-to-r from-[#8F1222] to-[#B4182D] px-4 text-xs font-semibold tracking-[0.015em] text-white shadow-[0_10px_28px_-10px_rgba(180,24,45,0.85)] transition-all duration-200 hover:border-[#F5D08A]/80 hover:from-[#A31628] hover:to-[#C81D34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D08A]"
                >
                  <span>Shop Christmas Sale</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        ) : null}

        {/* UNIFIED LAYERED STAGE */}
        <div className="relative mx-auto flex w-full max-w-[1160px] flex-1 flex-col items-center justify-center lg:my-auto lg:block lg:flex-none lg:h-[560px]">
          <div className="relative flex w-full items-center justify-center py-2 lg:contents">
            {/* LAYER 1 (BACK): MASSIVE THIN-STROKE EDITORIAL SERIF HEADLINE WITH MASKED CROSSFADE */}
            <div className="pointer-events-none select-none absolute inset-x-0 top-[44%] z-10 flex w-full -translate-y-1/2 items-center justify-center overflow-hidden py-3 lg:top-[84px] lg:translate-y-0">
              <motion.h1
                key={`word-${slide.id}`}
                data-testid="hero-editorial-word"
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 20, scale: 0.985 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.42, ease: CINEMATIC_EASE }}
                className="hero-serif-metallic text-center font-light leading-[0.88] tracking-[-0.03em] text-[clamp(4rem,18vw,7rem)] lg:text-[clamp(8rem,15vw,14rem)]"
              >
                {slide.word}
              </motion.h1>
            </div>

            {/* LAYER 2 (FOREGROUND): RESPONSIVE FLOATING STUDIO CAMERA PNG OVERLAPPING GIANT SERIF */}
            <div
              data-testid="hero-centerpiece-camera"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className="relative z-20 flex w-full items-center justify-center lg:absolute lg:left-1/2 lg:top-[6px] lg:w-auto lg:-translate-x-1/2"
            >
              <motion.div
                key={`aura-${accent.id}`}
                aria-hidden="true"
                initial={{ opacity: 0.45 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.75, ease: CINEMATIC_EASE }}
                className="pointer-events-none absolute h-[260px] w-[260px] sm:h-[340px] sm:w-[340px] rounded-full blur-3xl"
                style={{ background: accent.centerAura }}
              />

              <div className="relative flex h-[285px] w-full max-w-[350px] items-center justify-center sm:h-[350px] sm:max-w-[430px] lg:h-[415px] lg:w-[460px] lg:max-w-none">
                <motion.div
                  key={`camera-${slide.id}`}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 18, scale: 0.96 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.42, ease: CINEMATIC_EASE }}
                  className="relative flex h-full w-full flex-col items-center justify-center"
                >
                    <motion.div
                      animate={
                        prefersReducedMotion || !isActive
                          ? { y: 0 }
                          : { y: [0, -10, 0] }
                      }
                      transition={
                        prefersReducedMotion || !isActive
                          ? { duration: 0.2 }
                          : {
                              duration: 5.4,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }
                      }
                      className="relative flex h-full w-full items-center justify-center"
                    >
                      {!imgBroken ? (
                        <a
                          href={activeProductHref}
                          data-testid="hero-camera-image-link"
                          onClick={(e) => {
                            e.preventDefault();
                            handleOpenActiveProduct();
                          }}
                          aria-label={`View ${current.displayName} product page`}
                          className="group relative flex h-full w-full items-center justify-center rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
                        >
                          <img
                            src={current.displayImage}
                            alt={buildProductImageAltText({
                              title: current.displayName,
                              category: matchedProduct?.category,
                              shortSpec: current.displayTagline,
                            })}
                            width={500}
                            height={470}
                            decoding="async"
                            fetchPriority="high"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [slide.id]: true,
                              }))
                            }
                            className="max-h-[265px] w-auto max-w-[88%] select-none object-contain drop-shadow-[0_36px_54px_rgba(0,0,0,0.88)] drop-shadow-[0_0_34px_rgba(56,189,248,0.16)] transition-transform duration-300 group-hover:scale-[1.03] sm:max-h-[325px] lg:max-h-[385px]"
                          />
                        </a>
                      ) : (
                        <a
                          href={activeProductHref}
                          onClick={(e) => {
                            e.preventDefault();
                            handleOpenActiveProduct();
                          }}
                          aria-label={`View ${current.displayName} product page`}
                          className="flex h-64 w-64 flex-col items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-6 text-center transition-colors hover:border-cyan-300/45"
                        >
                          <ShieldCheck
                            className="h-10 w-10 text-cyan-300/80"
                            aria-hidden="true"
                          />
                          <p className="mt-3 text-sm font-medium text-slate-200">
                            {current.displayName}
                          </p>
                        </a>
                      )}

                      {/* INTERACTIVE HOTSPOT ON MOBILE / TABLET */}
                      <button
                        type="button"
                        onClick={handleOpenActiveProduct}
                        onMouseEnter={() => {
                          setHotspotFocused(true);
                          setIsHovered(true);
                        }}
                        onMouseLeave={() => {
                          setHotspotFocused(false);
                          setIsHovered(false);
                        }}
                        aria-label={`Inspect ${current.displayName} details`}
                        style={{
                          left: slide.hotspotPosition?.mobileLeft ?? '45%',
                          top: slide.hotspotPosition?.mobileTop ?? '55%',
                        }}
                        className="group absolute z-30 -translate-x-1/2 -translate-y-1/2 rounded-full p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 lg:hidden"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full animate-ping opacity-45"
                          style={{ background: accent.ringGlow }}
                        />
                        <span
                          aria-hidden="true"
                          className="relative block h-3.5 w-3.5 rounded-full border-2 bg-[#05080F]/80 transition-transform duration-200 group-hover:scale-125"
                          style={{
                            borderColor: accent.ringBorder,
                            boxShadow: `0 0 14px ${accent.ringGlow}`,
                          }}
                        />
                      </button>
                    </motion.div>

                  {/* Soft grounded studio shadow ellipse beneath floating camera */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none mx-auto -mt-2 h-5 w-44 rounded-full bg-black/75 blur-xl sm:w-56"
                  />
                </motion.div>
              </div>
            </div>

            {/* DESKTOP INTERACTIVE HOTSPOT + DASHED CALLOUT CONNECTOR LINE TO FLOATING PRICE CARD */}
            <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-0 lg:z-20">
              <motion.div
                key={`connector-${slide.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, ease: CINEMATIC_EASE }}
                className="relative h-full w-full"
              >
                <svg
                  viewBox="0 0 1160 560"
                  fill="none"
                  aria-hidden="true"
                  className="h-full w-full"
                >
                  <defs>
                    <linearGradient
                      id={`heroConnectorGrad-${slide.id}`}
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop
                        offset="0%"
                        stopColor={accent.connectorStart}
                        stopOpacity="0.95"
                      />
                      <stop
                        offset="55%"
                        stopColor={accent.connectorMid}
                        stopOpacity="0.55"
                      />
                      <stop
                        offset="100%"
                        stopColor={accent.connectorStart}
                        stopOpacity="0.22"
                      />
                    </linearGradient>
                  </defs>
                  <motion.path
                    d={connectorPath}
                    stroke={`url(#heroConnectorGrad-${slide.id})`}
                    strokeWidth={hotspotFocused ? '1.75' : '1.25'}
                    strokeDasharray="4 6"
                    strokeLinecap="round"
                    initial={prefersReducedMotion ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{
                      duration: 0.65,
                      delay: 0.08,
                      ease: CINEMATIC_EASE,
                    }}
                  />
                </svg>

                <button
                  type="button"
                  data-testid="hero-desktop-hotspot"
                  onClick={handleOpenActiveProduct}
                  onMouseEnter={() => {
                    setHotspotFocused(true);
                    setIsHovered(true);
                  }}
                  onMouseLeave={() => {
                    setHotspotFocused(false);
                    setIsHovered(false);
                  }}
                  onFocus={() => {
                    setHotspotFocused(true);
                    setIsKeyboardFocused(true);
                  }}
                  onBlur={() => {
                    setHotspotFocused(false);
                    setIsKeyboardFocused(false);
                  }}
                  aria-label={`Inspect ${current.displayName} lens and details`}
                  style={{
                    left: desktopHotspotLeft,
                    top: desktopHotspotTop,
                  }}
                  className="pointer-events-auto group absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0.5 rounded-full animate-ping opacity-40"
                    style={{ background: accent.ringGlow }}
                  />
                  <span
                    aria-hidden="true"
                    className="relative flex h-4 w-4 items-center justify-center rounded-full border-2 bg-[#05080F]/85 transition-transform duration-200 group-hover:scale-125"
                    style={{
                      borderColor: accent.ringBorder,
                      boxShadow: `0 0 18px ${accent.ringGlow}`,
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: accent.connectorStart }}
                    />
                  </span>
                </button>
              </motion.div>
            </div>
          </div>

          {/* BOTTOM ROW: SOCIAL PROOF (LEFT) + PROGRESS CONTROLS (CENTER) + FLOATING PRICE CARD (RIGHT) */}
          <div className="relative z-30 mt-4 flex w-full flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between lg:mt-0 lg:flex-nowrap lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-2">
            {/* SOCIAL PROOF BADGE (BOTTOM LEFT) */}
            <motion.button
              type="button"
              data-testid="hero-reviews-badge"
              aria-label="20+ Trusted Reviews — scroll to Buyers On Our Products"
              onClick={handleScrollToReviews}
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 20 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: CINEMATIC_EASE }}
              className="lg:pointer-events-auto order-2 sm:order-1 group flex cursor-pointer items-center gap-3.5 self-start rounded-2xl border border-white/[0.11] bg-white/[0.045] px-4 py-3 text-left backdrop-blur-xl transition-colors duration-300 hover:border-white/25 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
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
                  20+ Trusted Reviews
                </p>
                <p className="text-[11px] text-slate-400 whitespace-nowrap">
                  Verified Sri Lanka Homes &amp; Offices
                </p>
              </div>
            </motion.button>

            {/* MINIMALIST BOTTOM-CENTER PROGRESS PILLS & CHEVRON CONTROLS */}
            <div
              role="region"
              aria-label="Hero flagship camera slide controls"
              data-testid="hero-progress-controls"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onFocus={(e) => {
                if (isFocusVisible(e.target)) {
                  setIsKeyboardFocused(true);
                }
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setIsKeyboardFocused(false);
                }
              }}
              className="lg:pointer-events-auto order-3 sm:order-3 lg:order-2 flex w-full flex-col items-center justify-center pb-1 lg:w-auto lg:pb-2"
            >
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  data-testid="hero-prev-slide-btn"
                  onClick={() => stepSlide(-1)}
                  aria-label="Previous flagship camera"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-slate-300 backdrop-blur-md transition-colors duration-200 hover:border-cyan-300/50 hover:bg-white/[0.1] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <div
                  role="tablist"
                  aria-label="Select flagship camera"
                  className="flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-2 backdrop-blur-md"
                >
                  {HERO_CAMERAS.map((item, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Show ${item.model}`}
                        data-testid={`hero-slide-pill-${idx}`}
                        onClick={() => goToSlide(idx)}
                        className="group relative flex h-5 items-center justify-center px-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                      >
                        <span
                          className={`relative block h-1.5 overflow-hidden rounded-full transition-all duration-300 ${
                            isActive
                              ? 'w-12 bg-white/18'
                              : 'w-5 bg-white/22 group-hover:bg-white/45'
                          }`}
                        >
                          {isActive ? (
                            <span
                              data-testid="hero-active-progress-bar"
                              className="absolute inset-y-0 left-0 w-full origin-left rounded-full will-change-transform"
                              style={{
                                background: item.accent.progressFill,
                                boxShadow: `0 0 12px ${item.accent.progressGlow}`,
                                transform: `scaleX(${
                                  prefersReducedMotion ? 1 : progressRatio
                                })`,
                              }}
                            />
                          ) : null}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  data-testid="hero-next-slide-btn"
                  onClick={() => stepSlide(1)}
                  aria-label="Next flagship camera"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-slate-300 backdrop-blur-md transition-colors duration-200 hover:border-cyan-300/50 hover:bg-white/[0.1] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* FLOATING DARK GLASSMORPHISM PRICE CARD (BOTTOM RIGHT — PAUSES ROTATION ON HOVER) */}
            <motion.div
              data-testid="hero-floating-product-card"
              onMouseEnter={() => {
                setHotspotFocused(true);
                setIsHovered(true);
              }}
              onMouseLeave={() => {
                setHotspotFocused(false);
                setIsHovered(false);
              }}
              onFocus={(e) => {
                if (isFocusVisible(e.target)) {
                  setIsKeyboardFocused(true);
                }
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setIsKeyboardFocused(false);
                }
              }}
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.25, ease: CINEMATIC_EASE }}
              className={`lg:pointer-events-auto order-1 sm:order-2 lg:order-3 relative w-full sm:w-[382px] rounded-2xl border bg-[#0B1222]/65 p-4 backdrop-blur-2xl transition-all duration-300 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.12)] ${
                hotspotFocused
                  ? 'border-cyan-300/55 shadow-[0_24px_64px_-12px_rgba(34,211,238,0.28),inset_0_1px_0_rgba(255,255,255,0.18)]'
                  : 'border-white/[0.14] hover:border-white/25'
              }`}
            >
              <motion.div
                key={`card-${slide.id}`}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 6 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: CINEMATIC_EASE }}
                className="relative"
              >
                  {/* Top-right circular arrow link (↗) pointing to #/products/[handle] */}
                  <motion.a
                    href={activeProductHref}
                    data-testid="hero-card-inspect-btn"
                    whileHover={
                      prefersReducedMotion ? undefined : { scale: 1.06 }
                    }
                    whileTap={
                      prefersReducedMotion ? undefined : { scale: 0.94 }
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      handleOpenActiveProduct();
                    }}
                    aria-label={`View ${current.displayName} product page`}
                    className="group absolute right-0 top-0 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/18 bg-white/[0.08] text-white transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#05080F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                  >
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </motion.a>

                  <div className="flex items-center gap-3.5 pr-11">
                    {/* Studio camera thumbnail */}
                    <a
                      href={activeProductHref}
                      data-testid="hero-card-thumbnail-link"
                      onClick={(e) => {
                        e.preventDefault();
                        handleOpenActiveProduct();
                      }}
                      aria-label={`Open ${current.displayName}`}
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-b from-white/[0.09] to-white/[0.02] p-1.5 transition-colors hover:border-cyan-300/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                    >
                      {!imgBroken ? (
                        <img
                          src={current.displayImage}
                          alt={buildProductImageAltText({
                            title: current.displayName,
                            category: matchedProduct?.category,
                            shortSpec: current.displayTagline,
                          })}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [slide.id]: true,
                            }))
                          }
                          className="h-full w-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.65)]"
                        />
                      ) : (
                        <ShieldCheck
                          className="h-7 w-7 text-cyan-300/80"
                          aria-hidden="true"
                        />
                      )}
                    </a>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p
                          data-testid="hero-card-model-name"
                          className="truncate font-mono text-[11px] font-medium tracking-[0.04em]"
                          style={{ color: accent.labelText }}
                        >
                          {current.displayName}
                        </p>
                        {ENABLE_CHRISTMAS_SALE && current.isDiscounted ? (
                          <span
                            data-testid="hero-card-christmas-badge"
                            className="inline-flex shrink-0 items-center rounded-full border border-[#F5D08A]/45 bg-[#8F1222] px-2 py-0.5 text-[10px] font-semibold tracking-[0.02em] text-white"
                          >
                            {CHRISTMAS_SALE_CONFIG.dealBadgeLabel}
                            {current.savingsPercent
                              ? ` −${current.savingsPercent}%`
                              : ''}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-0.5 flex min-h-[28px] flex-wrap items-baseline gap-2">
                        {priceDisplayState === 'loading' ? (
                          <div
                            data-testid="hero-card-price-skeleton"
                            aria-busy="true"
                            aria-label="Loading live price"
                            className="luxury-glass-shimmer h-[22px] w-28 self-center rounded-md border border-white/[0.08] bg-white/[0.07]"
                          />
                        ) : (
                          <>
                            <p
                              data-testid="hero-card-price"
                              className="font-mono text-lg font-semibold tracking-tight text-white tabular-nums"
                            >
                              {formatRs(current.displayPrice)}
                            </p>
                            {current.compareAtPrice &&
                            current.compareAtPrice > current.displayPrice ? (
                              <span
                                data-testid="hero-card-compare-price"
                                className="font-mono text-xs text-slate-400 line-through tabular-nums"
                              >
                                {formatRs(current.compareAtPrice)}
                              </span>
                            ) : null}
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-2.5">
                    <p
                      data-testid="hero-card-tagline"
                      className="min-w-0 flex-1 text-[11.5px] leading-snug text-slate-300/90"
                    >
                      {current.displayTagline}
                    </p>
                    {matchedProduct &&
                    matchedProduct.inStock &&
                    matchedProduct.basePrice > 0 ? (
                      <motion.button
                        type="button"
                        data-testid="hero-card-add-to-cart-btn"
                        whileHover={
                          prefersReducedMotion ? undefined : { scale: 1.04 }
                        }
                        whileTap={
                          prefersReducedMotion ? undefined : { scale: 0.95 }
                        }
                        onClick={() => onQuickAdd(matchedProduct)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-cyan-300/40 bg-cyan-400/15 px-2.5 py-1.5 text-[11px] font-medium text-cyan-100 shadow-[0_0_16px_rgba(34,211,238,0.2)] transition-colors hover:border-cyan-200/75 hover:bg-cyan-400/25 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap"
                      >
                        <ShoppingBag className="h-3 w-3" aria-hidden="true" />
                        <span>Add to Cart</span>
                      </motion.button>
                    ) : (
                      <button
                        type="button"
                        data-testid="hero-card-view-model-btn"
                        onClick={handleOpenActiveProduct}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-cyan-300/60 hover:text-white whitespace-nowrap"
                      >
                        <span>Explore</span>
                      </button>
                    )}
                  </div>
                </motion.div>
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

          <path
            d="M0,124 C260,54 520,162 780,104 C1040,46 1240,130 1440,86 L1440,200 L0,200 Z"
            fill="url(#waveBackFill)"
          />
          <path
            d="M0,124 C260,54 520,162 780,104 C1040,46 1240,130 1440,86"
            fill="none"
            stroke="url(#waveGlossRim)"
            strokeWidth="1.25"
          />

          <path
            d="M0,152 C320,98 610,186 920,136 C1160,96 1320,148 1440,122 L1440,200 L0,200 Z"
            fill="url(#waveFrontFill)"
          />
          <path
            d="M0,152 C320,98 610,186 920,136 C1160,96 1320,148 1440,122"
            fill="none"
            stroke="url(#waveGlossRim)"
            strokeWidth="1"
            opacity="0.7"
          />
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-sky-300/25 to-transparent" />
      </div>
    </section>
  );
}
