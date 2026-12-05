import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { Product } from '../data/products';
import {
  computeHeroProgressRatio,
  HERO_AUTOPLAY_INTERVAL_MS,
  HeroCameraSlide,
  resolveHeroSlide,
  stepHeroSlideIndex,
} from '../utils/heroShowcaseLogic';
import { buildProductImageAltText } from '../utils/seoLogic';

/**
 * Curated flagship EZVIZ cameras featured in the rotating Hero showcase.
 * Easily editable: swap transparent PNG URLs, words, taglines, handles, or accent tints here.
 * Live LKR prices, stock status, and PDP links automatically sync when a matching Shopify product exists.
 */
export const HERO_CAMERAS: HeroCameraSlide[] = [
  {
    id: 'ezviz-h9c-pro-3k',
    word: 'Protected',
    model: 'EZVIZ H9c Pro 3K',
    tagline: 'Dual-Lens 360° Smart Outdoor Security',
    fallbackPrice: 24500,
    image: '/src/assets/images/official/h9c-dual-3k.png',
    handle: 'ezviz-h9c-pro-3k',
    matchKeywords: ['h9c pro 3k', 'h9c dual 3k', 'h9c 3k', 'h9c'],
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
    image: '/src/assets/images/official/h8c-pro-2k.png',
    handle: 'ezviz-h8c-pro-2k',
    matchKeywords: ['h8c pro 2k', 'h8c pro', 'h8c 2k', 'h8c'],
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
    image: '/src/assets/images/official/h6c-pro.png',
    handle: 'ezviz-h6c-pro-2k',
    matchKeywords: ['h6c pro 2k', 'h6c pro', 'h6c'],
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
    image: '/src/assets/images/official/hb8-lite-4g.png',
    handle: 'ezviz-eb8-4g',
    matchKeywords: ['eb8 4g', 'eb8', 'hb8 4g', 'hb8 lite 4g', '4g'],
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
  onNavigateToHandle?: (handleOrId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function HeroSection({
  products,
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

  const isPaused = isHovered || isKeyboardFocused;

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

  const hotspotDesktopLeft = slide.hotspotPosition?.desktopLeft ?? '42%';
  const hotspotDesktopTop = slide.hotspotPosition?.desktopTop ?? '51%';
  const hotspotMobileLeft = slide.hotspotPosition?.mobileLeft ?? '38%';
  const hotspotMobileTop = slide.hotspotPosition?.mobileTop ?? '58%';

  // Convert percentage hotspot coordinates into SVG 1160×620 stage coordinates for the curved dotted connector
  const connectorStartX = Math.round(
    (Number.parseFloat(hotspotDesktopLeft) / 100) * 1160
  );
  const connectorStartY = Math.round(
    (Number.parseFloat(hotspotDesktopTop) / 100) * 620
  );
  const connectorEndX = 786;
  const connectorEndY = 528;
  const connectorPath = `M ${connectorStartX} ${connectorStartY} C ${connectorStartX + 98} ${connectorStartY + 12}, 638 ${connectorEndY}, ${connectorEndX} ${connectorEndY}`;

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
    return () => window.cancelAnimationFrame(rafId);
  }, [isPaused, activeIndex]);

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

  return (
    <section
      aria-label="Flagship EZVIZ cameras hero showcase"
      data-testid="hero-rotating-showcase"
      data-active-slide={slide.id}
      data-paused={isPaused ? 'true' : 'false'}
      className="relative w-full overflow-hidden bg-[#05080F] text-white"
    >
      {/* 1. BACKGROUND & DYNAMIC PER-SLIDE AMBIENT CORNER LIGHTING */}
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
        <motion.div
          key={`glow-center-${accent.id}`}
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.95, ease: CINEMATIC_EASE }}
          className="absolute left-1/2 top-[44%] h-[480px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ background: accent.centerAura }}
        />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#03050A]/75 to-transparent" />
      </div>

      {/* MAIN STUDIO SHOWCASE STAGE */}
      <div className="relative z-10 mx-auto flex min-h-[780px] max-w-[1200px] flex-col justify-between px-4 pb-20 pt-24 sm:px-6 lg:min-h-[860px] lg:px-8 lg:pb-16 lg:pt-28">
        {/* UNIFIED LAYERED STAGE */}
        <div className="relative mx-auto flex w-full max-w-[1160px] flex-1 flex-col items-center justify-center lg:my-auto lg:block lg:flex-none lg:h-[636px]">
          <div className="relative flex w-full items-center justify-center py-4 lg:contents">
            {/* LAYER 1 (BACK): MASSIVE THIN-STROKE EDITORIAL SERIF HEADLINE WITH MASKED CROSSFADE */}
            <div className="pointer-events-none select-none absolute inset-x-0 top-[44%] z-10 flex w-full -translate-y-1/2 items-center justify-center overflow-hidden py-4 lg:top-[126px] lg:translate-y-0">
              <AnimatePresence mode="wait">
                <motion.h1
                  key={`word-${slide.id}`}
                  data-testid="hero-editorial-word"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 38, scale: 0.975 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -30, scale: 0.98 }
                  }
                  transition={{ duration: 0.56, ease: CINEMATIC_EASE }}
                  className="hero-serif-metallic text-center font-light leading-[0.88] tracking-[-0.03em] text-[clamp(4.3rem,20vw,7.5rem)] lg:text-[clamp(8.5rem,16.5vw,15.5rem)]"
                >
                  {slide.word}
                </motion.h1>
              </AnimatePresence>
            </div>

            {/* LAYER 2 (FOREGROUND): FLOATING STUDIO CAMERA PNG OVERLAPPING GIANT SERIF */}
            <div className="relative z-20 flex items-center justify-center lg:absolute lg:left-1/2 lg:top-[48px] lg:-translate-x-1/2">
              <motion.div
                key={`aura-${accent.id}`}
                aria-hidden="true"
                initial={{ opacity: 0.35 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.85, ease: CINEMATIC_EASE }}
                className="pointer-events-none absolute h-[260px] w-[260px] sm:h-[340px] sm:w-[340px] rounded-full blur-3xl"
                style={{ background: accent.centerAura }}
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={`camera-${slide.id}`}
                  data-testid="hero-centerpiece-camera"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 44, scale: 0.94 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -28, scale: 0.93 }
                  }
                  transition={{ duration: 0.62, ease: CINEMATIC_EASE }}
                  className="relative"
                >
                  {/* Continuous subtle studio floating levitation */}
                  <motion.div
                    animate={
                      prefersReducedMotion ? undefined : { y: [0, -10, 0] }
                    }
                    transition={{
                      duration: 5.6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="relative flex h-[290px] w-[290px] sm:h-[370px] sm:w-[370px] lg:h-[430px] lg:w-[430px] items-center justify-center"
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
                        className="h-full w-full object-contain select-none drop-shadow-[0_34px_52px_rgba(0,0,0,0.88)] drop-shadow-[0_0_38px_rgba(56,189,248,0.18)]"
                      />
                    ) : (
                      <div className="flex h-64 w-64 flex-col items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-center">
                        <ShieldCheck
                          className="h-12 w-12 text-cyan-300"
                          aria-hidden="true"
                        />
                        <p className="mt-3 text-sm font-medium text-slate-200">
                          {current.displayName}
                        </p>
                      </div>
                    )}

                    {/* Mobile/Tablet interactive hotspot dot anchored over camera lens */}
                    <motion.button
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
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, scale: 0.4 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{
                        duration: 0.45,
                        delay: 0.25,
                        ease: CINEMATIC_EASE,
                      }}
                      aria-label={`Inspect ${current.displayName} specifications`}
                      style={{ left: hotspotMobileLeft, top: hotspotMobileTop }}
                      className="lg:hidden absolute z-30 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                    >
                      <span
                        aria-hidden="true"
                        className="hero-hotspot-ring absolute h-4 w-4 rounded-full border"
                        style={{ borderColor: accent.ringBorder }}
                      />
                      <span
                        aria-hidden="true"
                        className="relative h-2.5 w-2.5 rounded-full bg-white"
                        style={{
                          boxShadow: `0 0 14px ${accent.ringGlow}`,
                        }}
                      />
                    </motion.button>
                  </motion.div>

                  {/* Grounded studio floor shadow ellipse */}
                  <div
                    aria-hidden="true"
                    className="mx-auto mt-1 h-5 w-44 sm:w-56 rounded-full bg-black/75 blur-xl"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* LAYER 3 (DESKTOP): RE-PULSING HOTSPOT + CURVED DOTTED SVG CONNECTOR */}
          <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-0 lg:z-30">
            <AnimatePresence mode="wait">
              <motion.div
                key={`connector-${slide.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.32 }}
                className="relative h-full w-full"
              >
                <svg
                  viewBox="0 0 1160 620"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="h-full w-full"
                >
                  <defs>
                    <linearGradient
                      id={`heroConnectorGrad-${slide.id}`}
                      x1={connectorStartX}
                      y1={connectorStartY}
                      x2={connectorEndX}
                      y2={connectorEndY}
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop
                        offset="0%"
                        stopColor={accent.connectorStart}
                        stopOpacity="0.95"
                      />
                      <stop
                        offset="55%"
                        stopColor={accent.connectorMid}
                        stopOpacity="0.72"
                      />
                      <stop
                        offset="100%"
                        stopColor="#94A3B8"
                        stopOpacity="0.48"
                      />
                    </linearGradient>
                    <mask
                      id={`heroConnectorRevealMask-${slide.id}`}
                      maskUnits="userSpaceOnUse"
                      x="0"
                      y="0"
                      width="1160"
                      height="620"
                    >
                      <motion.path
                        d={connectorPath}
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
                          duration: 0.78,
                          delay: 0.24,
                          ease: CINEMATIC_EASE,
                        }}
                      />
                    </mask>
                  </defs>
                  <path
                    d={connectorPath}
                    stroke={`url(#heroConnectorGrad-${slide.id})`}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="1.5 8"
                    mask={`url(#heroConnectorRevealMask-${slide.id})`}
                  />
                  <motion.circle
                    cx={connectorEndX}
                    cy={connectorEndY}
                    r="3.2"
                    fill={accent.connectorStart}
                    initial={
                      prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }
                    }
                    animate={{ opacity: 0.92 }}
                    transition={{ duration: 0.3, delay: 0.72 }}
                  />
                </svg>

                {/* Desktop pulsing circular optical lens hotspot (pauses rotation on hover/focus) */}
                <motion.button
                  type="button"
                  data-testid="hero-camera-hotspot"
                  onClick={handleOpenActiveProduct}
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
                      setHotspotFocused(true);
                      setIsKeyboardFocused(true);
                    }
                  }}
                  onBlur={() => {
                    setHotspotFocused(false);
                    setIsKeyboardFocused(false);
                  }}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, scale: 0.35 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: 0.48,
                    delay: 0.22,
                    ease: CINEMATIC_EASE,
                  }}
                  aria-label={`Inspect ${current.displayName} product details`}
                  style={{
                    left: hotspotDesktopLeft,
                    top: hotspotDesktopTop,
                  }}
                  className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <span
                    aria-hidden="true"
                    className="hero-hotspot-ring absolute h-5 w-5 rounded-full border"
                    style={{
                      borderColor: accent.ringBorder,
                      backgroundColor: 'rgba(103, 232, 249, 0.14)',
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="relative h-2.5 w-2.5 rounded-full bg-white transition-transform duration-200 hover:scale-125"
                    style={{
                      boxShadow: `0 0 16px ${accent.ringGlow}`,
                    }}
                  />
                </motion.button>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* BOTTOM ROW: SOCIAL PROOF (LEFT) + PROGRESS CONTROLS (CENTER) + FLOATING PRICE CARD (RIGHT) */}
          <div className="relative z-30 mt-6 flex w-full flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between lg:mt-0 lg:flex-nowrap lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-2">
            {/* SOCIAL PROOF BADGE (BOTTOM LEFT) */}
            <motion.button
              type="button"
              onClick={handleScrollToReviews}
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 20 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: CINEMATIC_EASE }}
              className="lg:pointer-events-auto order-2 sm:order-1 group flex items-center gap-3.5 self-start rounded-2xl border border-white/[0.1] bg-[#0B1221]/68 px-4 py-3 text-left backdrop-blur-xl transition-colors duration-300 hover:border-white/20 hover:bg-[#0E172A]/82 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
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
                  2,500+ Trusted Reviews
                </p>
                <p className="text-[11px] text-slate-400 whitespace-nowrap">
                  Verified Sri Lanka Homes &amp; Offices
                </p>
              </div>
            </motion.button>

            {/* MINIMALIST CENTER PROGRESS PILL CONTROLS + CHEVRONS */}
            <div
              role="region"
              aria-label="Hero camera slide controls"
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
              className="lg:pointer-events-auto order-3 sm:order-3 lg:order-2 flex w-full items-center justify-center gap-3 pb-1 lg:w-auto lg:pb-2"
            >
              <button
                type="button"
                data-testid="hero-prev-slide-btn"
                onClick={() => stepSlide(-1)}
                aria-label="Previous flagship camera"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.12] bg-[#0B1221]/70 text-slate-300 backdrop-blur-md transition-colors duration-200 hover:border-cyan-300/50 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <div
                role="tablist"
                aria-label="Select flagship camera"
                className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#080E1B]/72 px-3 py-2 backdrop-blur-xl"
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
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.12] bg-[#0B1221]/70 text-slate-300 backdrop-blur-md transition-colors duration-200 hover:border-cyan-300/50 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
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
              className={`lg:pointer-events-auto order-1 sm:order-2 lg:order-3 relative w-full sm:w-[382px] rounded-2xl border bg-[#0B1222]/78 p-4 backdrop-blur-2xl transition-all duration-300 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.12)] ${
                hotspotFocused
                  ? 'border-cyan-300/55 shadow-[0_24px_64px_-12px_rgba(34,211,238,0.28),inset_0_1px_0_rgba(255,255,255,0.18)]'
                  : 'border-white/[0.14] hover:border-white/25'
              }`}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={`card-${slide.id}`}
                  initial={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -8 }
                  }
                  transition={{ duration: 0.32, ease: CINEMATIC_EASE }}
                >
                  {/* Top-right circular arrow button (↗) pointing to /products/[handle] */}
                  <motion.button
                    type="button"
                    data-testid="hero-card-inspect-btn"
                    whileHover={
                      prefersReducedMotion ? undefined : { scale: 1.06 }
                    }
                    whileTap={
                      prefersReducedMotion ? undefined : { scale: 0.94 }
                    }
                    onClick={handleOpenActiveProduct}
                    aria-label={`View ${current.displayName} product page`}
                    className="group absolute right-0 top-0 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/18 bg-white/[0.08] text-white transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#05080F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                  >
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </motion.button>

                  <div className="flex items-center gap-3.5 pr-11">
                    {/* Studio camera thumbnail */}
                    <button
                      type="button"
                      onClick={handleOpenActiveProduct}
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
                      <p
                        data-testid="hero-card-model-name"
                        className="truncate font-mono text-[11px] font-medium tracking-[0.04em]"
                        style={{ color: accent.labelText }}
                      >
                        {current.displayName}
                      </p>
                      <p
                        data-testid="hero-card-price"
                        className="mt-0.5 font-mono text-lg font-semibold tracking-tight text-white tabular-nums"
                      >
                        {formatRs(current.displayPrice)}
                      </p>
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
              </AnimatePresence>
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
