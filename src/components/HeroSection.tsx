import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  MessageCircle,
  Pause,
  Play,
  ShoppingBag,
} from 'lucide-react';
import { Product, PRODUCTS, STORE_INFO } from '../data/products';
import { formatLKR } from '../utils/storeLogic';

export const CINEMATIC_HERO_BACKDROP =
  '/src/assets/images/cinematic_hero_backdrop_1796283999664.jpg';

const AUTO_ADVANCE_MS = 6000;
const CINEMATIC_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface HeroSectionProps {
  onExploreProducts: () => void;
  onWhatsAppInquiry: () => void;
  onInspectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const FLAGSHIP_IDS = [
  'ezviz-h8c-pro-4k',
  'ezviz-h9c-dual-lens',
  'ezviz-eb3-solar-kit',
] as const;

interface ChapterMeta {
  num: string;
  short: string;
  tagline: string;
  auraClass: string;
  ringAccent: string;
}

const FLAGSHIP_CHAPTERS: Record<string, ChapterMeta> = {
  'ezviz-h8c-pro-4k': {
    num: '01',
    short: 'H8c Pro 4K',
    tagline: '4K Ultra HD 360° motorized pan-tilt clarity.',
    auraClass:
      'from-sky-400/28 via-blue-500/16 to-transparent',
    ringAccent: 'rgba(125, 211, 252, 0.36)',
  },
  'ezviz-h9c-dual-lens': {
    num: '02',
    short: 'H9c Dual 3K',
    tagline: 'Dual-lens wide overview paired with smart auto-tracking.',
    auraClass:
      'from-indigo-400/28 via-sky-500/16 to-transparent',
    ringAccent: 'rgba(165, 180, 252, 0.38)',
  },
  'ezviz-eb3-solar-kit': {
    num: '03',
    short: 'EB3 Solar',
    tagline: 'Wire-free 2K outdoor security powered by sunlight.',
    auraClass:
      'from-emerald-400/24 via-teal-400/14 to-transparent',
    ringAccent: 'rgba(110, 231, 183, 0.36)',
  },
};

export function HeroSection({
  onExploreProducts,
  onWhatsAppInquiry,
  onInspectProduct,
  onQuickAdd,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLElement | null>(null);

  const flagships = useMemo(
    () =>
      FLAGSHIP_IDS.map((id) => PRODUCTS.find((p) => p.id === id)).filter(
        (p): p is Product => Boolean(p)
      ),
    []
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const current = flagships[activeIndex] ?? PRODUCTS[0];
  const currentMeta = FLAGSHIP_CHAPTERS[current.id] ?? {
    num: '01',
    short: current.name,
    tagline: current.shortSpec,
    auraClass: 'from-sky-400/28 via-blue-500/16 to-transparent',
    ringAccent: 'rgba(125, 211, 252, 0.36)',
  };

  const isAutoPlaying =
    !prefersReducedMotion && !isPausedByUser && !isHovered && flagships.length > 1;

  // Auto-advance cinematic spotlight reel
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % flagships.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, flagships.length, activeIndex]);

  // Pointer-driven subtle 3D parallax springs (compositor transforms only)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 90, damping: 22, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 90, damping: 22, mass: 0.6 });

  const bgShiftX = useTransform(smoothX, [-1, 1], [14, -14]);
  const bgShiftY = useTransform(smoothY, [-1, 1], [10, -10]);
  const productShiftX = useTransform(smoothX, [-1, 1], [-12, 12]);
  const productShiftY = useTransform(smoothY, [-1, 1], [-8, 8]);
  const productRotateY = useTransform(smoothX, [-1, 1], [-7, 7]);
  const productRotateX = useTransform(smoothY, [-1, 1], [5, -5]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse') return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerX.set(Math.max(-1, Math.min(1, normX)));
    pointerY.set(Math.max(-1, Math.min(1, normY)));
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <section
      ref={stageRef}
      aria-label="Storefront hero"
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={handlePointerLeave}
      className="relative w-full overflow-hidden bg-[#060911] text-white"
    >
      {/* Full-Bleed Cinematic Dark Atmospheric Backdrop with Slow Ken Burns + Parallax */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          style={prefersReducedMotion ? undefined : { x: bgShiftX, y: bgShiftY }}
          className="h-full w-full will-change-transform"
        >
          <motion.img
            src={CINEMATIC_HERO_BACKDROP}
            alt=""
            referrerPolicy="no-referrer"
            initial={prefersReducedMotion ? { scale: 1.03 } : { scale: 1.08 }}
            animate={
              prefersReducedMotion
                ? { scale: 1.03 }
                : {
                    scale: [1.04, 1.1, 1.04],
                    x: ['0%', '-1.5%', '0%'],
                  }
            }
            transition={{
              duration: 24,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="h-full w-full object-cover object-center opacity-95 will-change-transform"
          />
        </motion.div>

        {/* Subtle drifting atmospheric twilight mist sweep */}
        {!prefersReducedMotion ? (
          <motion.div
            animate={{
              x: ['-12%', '12%', '-12%'],
              opacity: [0.16, 0.3, 0.16],
            }}
            transition={{
              duration: 16,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute -inset-x-24 top-1/4 h-72 rounded-full bg-gradient-to-r from-transparent via-sky-300/15 to-transparent blur-3xl will-change-transform"
          />
        ) : null}

        {/* Left-to-right readability veil keeping obsidian clarity behind typography */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#050810]/94 via-[#050810]/58 to-transparent" />
        {/* Top & bottom cinema vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#050810]/55 via-transparent to-[#050810]/92" />
      </div>

      {/* Main Widescreen Cinema Stage */}
      <div className="relative mx-auto flex min-h-[600px] max-w-[1200px] flex-col justify-between px-4 pb-8 pt-24 sm:px-6 lg:min-h-[690px] lg:px-8 lg:pb-10 lg:pt-28">
        <div className="my-auto grid grid-cols-1 items-center gap-10 py-6 lg:grid-cols-12 lg:gap-8">
          {/* LEFT: Masked Staggered Editorial Typography */}
          <div className="lg:col-span-6">
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
              className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-slate-300"
            >
              {STORE_INFO.domain} · 75A Mirihana Rd, Nugegoda
            </motion.p>

            <h1 className="mt-5 font-display text-[clamp(2.65rem,5.2vw,4.45rem)] font-bold leading-[1.03] tracking-tight text-white">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  className="block"
                  initial={prefersReducedMotion ? false : { y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.72, delay: 0.08, ease: CINEMATIC_EASE }}
                >
                  The Next
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span
                  className="block bg-gradient-to-r from-white via-white to-sky-200/90 bg-clip-text text-transparent"
                  initial={prefersReducedMotion ? false : { y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.78, delay: 0.18, ease: CINEMATIC_EASE }}
                >
                  Generation
                </motion.span>
              </span>
            </h1>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: CINEMATIC_EASE }}
              className="mt-5 max-w-md"
            >
              <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
                Original EZVIZ <span className="whitespace-nowrap">Wi-Fi</span>{' '}
                cameras in Nugegoda.
              </p>
              <div className="relative mt-1 min-h-[52px] sm:min-h-[32px]">
                <AnimatePresence initial={false}>
                  <motion.p
                    key={current.id}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.4, ease: CINEMATIC_EASE }}
                    className="absolute inset-x-0 top-0 text-base leading-relaxed text-sky-200/90 sm:text-lg"
                  >
                    {currentMeta.tagline}
                  </motion.p>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Cinematic Action Controls */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.4, ease: CINEMATIC_EASE }}
              className="mt-8 flex flex-wrap items-center gap-5"
            >
              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={onExploreProducts}
                className="group relative inline-flex min-h-[46px] items-center justify-center gap-2 overflow-hidden rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#070B14] shadow-[0_12px_32px_-8px_rgba(255,255,255,0.42)] transition-colors hover:bg-slate-100 whitespace-nowrap"
              >
                <span className="relative z-10">Explore Products</span>
                <ArrowRight
                  className="relative z-10 h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </motion.button>

              <button
                type="button"
                onClick={() => onInspectProduct(current)}
                className="group inline-flex min-h-[46px] items-center gap-3 text-sm font-medium text-white/90 transition-colors hover:text-white whitespace-nowrap"
              >
                <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-white/10 backdrop-blur-md transition-all duration-300 group-hover:scale-105 group-hover:border-white/85 group-hover:bg-white/20">
                  {!prefersReducedMotion ? (
                    <motion.span
                      aria-hidden="true"
                      animate={{ scale: [1, 1.32], opacity: [0.42, 0] }}
                      transition={{
                        duration: 2.4,
                        repeat: Infinity,
                        ease: 'easeOut',
                      }}
                      className="pointer-events-none absolute inset-0 rounded-full border border-white/50"
                    />
                  ) : null}
                  <Play
                    className="ml-0.5 h-4 w-4 fill-white text-white transition-transform duration-200 group-hover:scale-110"
                    aria-hidden="true"
                  />
                </span>
                <span>Inspect {currentMeta.short}</span>
              </button>

              <button
                type="button"
                onClick={onWhatsAppInquiry}
                className="inline-flex min-h-[42px] items-center gap-2 text-xs font-medium text-slate-300 transition-colors hover:text-white whitespace-nowrap"
              >
                <MessageCircle
                  className="h-4 w-4 shrink-0 text-emerald-400"
                  aria-hidden="true"
                />
                <span>WhatsApp Sales</span>
              </button>
            </motion.div>
          </div>

          {/* RIGHT: 3D-Floating Official EZVIZ Hardware with Precision Optical Orbit Stage */}
          <div className="relative flex flex-col items-center justify-center lg:col-span-6 lg:items-end">
            <div
              className="relative flex h-[290px] w-full max-w-[460px] items-center justify-center sm:h-[345px] lg:h-[385px]"
              style={{ perspective: 1000 }}
            >
              {/* Model-matched volumetric radial spotlight aura (overlapping cross-fade) */}
              <AnimatePresence initial={false}>
                <motion.div
                  key={`aura-${current.id}`}
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.75, ease: CINEMATIC_EASE }}
                  className={`pointer-events-none absolute h-72 w-72 rounded-full bg-radial ${currentMeta.auraClass} blur-3xl`}
                />
              </AnimatePresence>

              {/* Precision 360° Optical Pan-Tilt Hairline Orbit Rings (pure geometry, ultra-subtle) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <motion.svg
                  viewBox="0 0 360 360"
                  className="h-[270px] w-[270px] sm:h-[320px] sm:w-[320px] lg:h-[350px] lg:w-[350px]"
                  animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                  transition={{ duration: 44, repeat: Infinity, ease: 'linear' }}
                >
                  <circle
                    cx="180"
                    cy="180"
                    r="164"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="1"
                    strokeDasharray="6 10"
                  />
                  <path
                    d="M 180 16 A 164 164 0 0 1 312 84"
                    fill="none"
                    stroke={currentMeta.ringAccent}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 180 344 A 164 164 0 0 1 48 276"
                    fill="none"
                    stroke={currentMeta.ringAccent}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </motion.svg>

                <motion.svg
                  viewBox="0 0 300 300"
                  className="absolute h-[205px] w-[205px] sm:h-[245px] sm:w-[245px] lg:h-[270px] lg:w-[270px]"
                  animate={prefersReducedMotion ? undefined : { rotate: -360 }}
                  transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
                >
                  <circle
                    cx="150"
                    cy="150"
                    r="134"
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="1"
                  />
                  <path
                    d="M 42 74 A 134 134 0 0 1 150 16"
                    fill="none"
                    stroke="rgba(255,255,255,0.34)"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                  />
                </motion.svg>
              </div>

              {/* Grounded contact shadow breathing in sync with floating hardware */}
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        scaleX: [1, 0.88, 1],
                        opacity: [0.8, 0.52, 0.8],
                      }
                }
                transition={{
                  duration: 5.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute bottom-5 h-8 w-52 rounded-full bg-black/85 blur-xl will-change-transform"
              />

              {/* Parallax & 3D Tilt Product Stage — overlapping cross-glide with zero empty frame */}
              <motion.div
                style={
                  prefersReducedMotion
                    ? undefined
                    : {
                        x: productShiftX,
                        y: productShiftY,
                        rotateX: productRotateX,
                        rotateY: productRotateY,
                      }
                }
                className="relative h-full w-full will-change-transform"
              >
                <AnimatePresence initial={false}>
                  <motion.div
                    key={current.id}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: 42, scale: 0.92, rotate: -2 }
                    }
                    animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: -42, scale: 0.92, rotate: 2 }
                    }
                    transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
                    className="absolute inset-0 flex h-full w-full items-center justify-center"
                  >
                    <motion.button
                      type="button"
                      onClick={() => onInspectProduct(current)}
                      aria-label={`Inspect specifications for ${current.name}`}
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : { y: [0, -10, 0] }
                      }
                      transition={{
                        duration: 5.4,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="group relative flex h-full w-full items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300 will-change-transform"
                    >
                      <img
                        src={current.image}
                        alt={current.name}
                        referrerPolicy="no-referrer"
                        className="h-full max-h-[250px] w-auto object-contain drop-shadow-[0_32px_42px_rgba(0,0,0,0.78)] transition-transform duration-500 ease-out group-hover:scale-[1.05] sm:max-h-[300px] lg:max-h-[330px]"
                      />
                    </motion.button>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Translucent Dark Liquid Glass Caption Bar with Overlapping Spec Transitions */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.35, ease: CINEMATIC_EASE }}
              className="mt-1 flex w-full max-w-[460px] items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/[0.07] px-4 py-3 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.7)] backdrop-blur-xl"
            >
              <div className="relative h-9 min-w-0 flex-1 overflow-hidden">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={`caption-${current.id}`}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: CINEMATIC_EASE }}
                    className="absolute inset-0 flex flex-col justify-center"
                  >
                    <p className="truncate text-xs font-semibold text-white">
                      {current.name}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-slate-300">
                      {current.shortSpec}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <div className="relative h-5 min-w-[84px] overflow-hidden text-right">
                  <AnimatePresence initial={false}>
                    <motion.span
                      key={`price-${current.id}`}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.3, ease: CINEMATIC_EASE }}
                      className="absolute inset-0 flex items-center justify-end font-mono text-sm font-semibold text-white tabular-nums whitespace-nowrap"
                    >
                      {formatLKR(current.basePrice)}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                  onClick={() => onQuickAdd(current)}
                  aria-label={`Add ${current.name} to cart`}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-[#070B14] transition-colors hover:bg-slate-200 whitespace-nowrap"
                >
                  <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Add</span>
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* BOTTOM CINEMATIC RAIL: Quiet Guarantees + Auto-Advancing 01/02/03 Model Selector */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.45, ease: CINEMATIC_EASE }}
          className="mt-4 flex flex-col justify-between gap-4 border-t border-white/12 pt-5 md:flex-row md:items-center"
        >
          <p className="text-xs text-slate-400">
            <span className="text-slate-200">2-Year Local Warranty</span>
            <span className="mx-2 text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-200">Same-Day Colombo COD</span>
            <span className="mx-2 text-slate-600" aria-hidden="true">
              ·
            </span>
            <span>Sealed Original Stock</span>
          </p>

          <div className="flex flex-wrap items-center gap-5 sm:gap-6">
            <div
              role="tablist"
              aria-label="Switch flagship camera spotlight"
              className="flex flex-wrap items-center gap-5 sm:gap-7"
            >
              {flagships.map((item, idx) => {
                const active = idx === activeIndex;
                const meta = FLAGSHIP_CHAPTERS[item.id] ?? {
                  num: `0${idx + 1}`,
                  short: item.name,
                };
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveIndex(idx)}
                    className={`group relative flex items-baseline gap-2 pb-2 text-left transition-colors whitespace-nowrap ${
                      active
                        ? 'text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="font-mono text-[11px] opacity-70 tabular-nums">
                      {meta.num}
                    </span>
                    <span className="text-xs font-semibold">{meta.short}</span>

                    {/* Base track */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-white/15"
                    />

                    {/* Active hairline progress bar (compositor scaleX) */}
                    {active ? (
                      <motion.span
                        key={`progress-${activeIndex}-${isAutoPlaying ? 'run' : 'hold'}`}
                        aria-hidden="true"
                        initial={{ scaleX: isAutoPlaying ? 0 : 1 }}
                        animate={{ scaleX: 1 }}
                        transition={
                          isAutoPlaying
                            ? { duration: AUTO_ADVANCE_MS / 1000, ease: 'linear' }
                            : { duration: 0.25 }
                        }
                        style={{ transformOrigin: '0% 50%' }}
                        className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-white will-change-transform"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {!prefersReducedMotion ? (
              <button
                type="button"
                onClick={() => setIsPausedByUser((prev) => !prev)}
                aria-label={
                  isPausedByUser
                    ? 'Resume flagship spotlight slideshow'
                    : 'Pause flagship spotlight slideshow'
                }
                aria-pressed={isPausedByUser}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-slate-200 transition-colors hover:border-white/45 hover:bg-white/15 hover:text-white"
              >
                {isPausedByUser ? (
                  <Play className="ml-0.5 h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            ) : null}
          </div>
        </motion.div>
      </div>

      {/* Smooth Liquid Glass Horizon Seam into Light Storefront Below */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
      />
    </section>
  );
}
