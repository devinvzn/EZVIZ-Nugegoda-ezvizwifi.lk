import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Box,
  Image as ImageIcon,
  MessageCircle,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  RotateCw,
  ShoppingBag,
} from 'lucide-react';
import { Product, PRODUCTS, STORE_INFO } from '../data/products';
import { formatLKR } from '../utils/storeLogic';
import {
  type OrbitSphericalPreset,
  SHOWCASE_MODEL_IDS,
} from '../three/cameraMath';
import {
  Camera3DShowcase,
  type Camera3DShowcaseHandle,
} from './Camera3DShowcase';

export const CINEMATIC_HERO_BACKDROP =
  '/src/assets/images/cinematic_hero_backdrop_1796283999664.jpg';

const AUTO_ADVANCE_MS = 10000;
const CINEMATIC_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface HeroSectionProps {
  onExploreProducts: () => void;
  onWhatsAppInquiry: () => void;
  onInspectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

interface ChapterMeta {
  num: string;
  short: string;
  modelCode: string;
  tagline: string;
  auraClass: string;
}

const FLAGSHIP_CHAPTERS: Record<string, ChapterMeta> = {
  'ezviz-h8c-pro-4k': {
    num: '01',
    short: 'H8c Pro 4K',
    modelCode: 'H8c Pro · 4K PTZ',
    tagline: '4K Ultra HD 360° motorized pan-tilt clarity with active defense.',
    auraClass: 'from-sky-400/24 via-blue-500/12 to-transparent',
  },
  'ezviz-h9c-dual-lens': {
    num: '02',
    short: 'H9c Dual 3K',
    modelCode: 'H9c Dual · Twin 3K',
    tagline: 'Dual-lens wide overview paired with smart telephoto auto-tracking.',
    auraClass: 'from-indigo-400/24 via-sky-500/12 to-transparent',
  },
  'ezviz-hb8-wirefree': {
    num: '03',
    short: 'HB8 / H8B 2K+',
    modelCode: 'HB8 (H8B) · Wire-Free',
    tagline: '100% wire-free 360° battery PTZ with 210-day runtime & 32GB eMMC.',
    auraClass: 'from-emerald-400/22 via-teal-400/10 to-transparent',
  },
};

const QUICK_ANGLE_PRESETS: Array<{
  id: OrbitSphericalPreset['id'];
  label: string;
}> = [
  { id: 'hero', label: '3/4' },
  { id: 'front', label: 'Front' },
  { id: 'profile', label: 'Side' },
  { id: 'rear', label: 'Mount' },
];

export function HeroSection({
  onExploreProducts,
  onWhatsAppInquiry,
  onInspectProduct,
  onQuickAdd,
}: HeroSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const showcaseRef = useRef<Camera3DShowcaseHandle | null>(null);

  const flagships = useMemo(
    () =>
      SHOWCASE_MODEL_IDS.map((id) => PRODUCTS.find((p) => p.id === id)).filter(
        (p): p is Product => Boolean(p)
      ),
    []
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [isStageHovered, setIsStageHovered] = useState(false);
  const [isDragging3D, setIsDragging3D] = useState(false);
  const [liveAngle, setLiveAngle] = useState(24);
  const [activePreset, setActivePreset] =
    useState<OrbitSphericalPreset['id']>('hero');

  const current = flagships[activeIndex] ?? PRODUCTS[0];
  const currentMeta = FLAGSHIP_CHAPTERS[current.id] ?? {
    num: '01',
    short: current.name,
    modelCode: current.sku,
    tagline: current.shortSpec,
    auraClass: 'from-sky-400/24 via-blue-500/12 to-transparent',
  };

  const isAutoPlaying =
    !prefersReducedMotion &&
    !isPausedByUser &&
    !isStageHovered &&
    !isDragging3D &&
    flagships.length > 1;

  // Auto-advance model spotlight only when user is idle
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % flagships.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, flagships.length, activeIndex]);

  const handleSelectModel = (idx: number) => {
    setActiveIndex(idx);
    setActivePreset('hero');
    setIsPausedByUser(true);
  };

  const handlePresetClick = (presetId: OrbitSphericalPreset['id']) => {
    setActivePreset(presetId);
    setViewMode('3d');
    setIsPausedByUser(true);
    showcaseRef.current?.applyPreset(presetId);
  };

  const handleDragStateChange = (dragging: boolean) => {
    setIsDragging3D(dragging);
    if (dragging) {
      setIsPausedByUser(true);
    }
  };

  return (
    <section
      aria-label="Storefront hero"
      className="relative w-full overflow-hidden bg-[#060911] text-white"
    >
      {/* Full-Bleed Cinematic Dark Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <img
          src={CINEMATIC_HERO_BACKDROP}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full scale-[1.03] object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050810]/95 via-[#050810]/68 to-[#050810]/45" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050810]/60 via-transparent to-[#050810]/94" />
      </div>

      {/* Main Widescreen Cinema Stage */}
      <div className="relative mx-auto flex min-h-[640px] max-w-[1200px] flex-col justify-between px-4 pb-8 pt-24 sm:px-6 lg:min-h-[720px] lg:px-8 lg:pb-10 lg:pt-28">
        <div className="my-auto grid grid-cols-1 items-center gap-8 py-4 lg:grid-cols-12 lg:gap-8">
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
                  initial={
                    prefersReducedMotion ? false : { y: '105%', opacity: 0 }
                  }
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.72,
                    delay: 0.08,
                    ease: CINEMATIC_EASE,
                  }}
                >
                  The Next
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span
                  className="block bg-gradient-to-r from-white via-white to-sky-200/90 bg-clip-text text-transparent"
                  initial={
                    prefersReducedMotion ? false : { y: '105%', opacity: 0 }
                  }
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.78,
                    delay: 0.18,
                    ease: CINEMATIC_EASE,
                  }}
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
              <div className="relative mt-1 min-h-[54px] sm:min-h-[48px]">
                <AnimatePresence initial={false}>
                  <motion.p
                    key={current.id}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 10 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -10 }
                    }
                    transition={{ duration: 0.4, ease: CINEMATIC_EASE }}
                    className="absolute inset-x-0 top-0 text-base leading-relaxed text-sky-200/90 sm:text-lg"
                  >
                    {currentMeta.tagline}
                  </motion.p>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Primary Storefront CTAs */}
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
                <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-[#0E1626]/90 transition-all duration-300 group-hover:scale-105 group-hover:border-white/85 group-hover:bg-white/20">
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

          {/* RIGHT: Unobstructed Interactive 3D Hardware Showcase Stage (H8c Pro · H9c Dual · HB8 / H8B) */}
          <div
            onPointerEnter={() => setIsStageHovered(true)}
            onPointerLeave={() => setIsStageHovered(false)}
            className="relative flex flex-col items-center justify-center lg:col-span-6 lg:items-end"
          >
            {/* 100% Unobstructed Interactive 3D Stage — zero floating overlays or backdrop-filter over WebGL */}
            <div className="relative flex h-[340px] w-full max-w-[500px] items-center justify-center sm:h-[385px] lg:h-[420px]">
              {/* Soft volumetric spotlight aura behind 3D model */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute h-72 w-72 rounded-full bg-radial ${currentMeta.auraClass} opacity-90 transition-opacity duration-500`}
              />

              {/* Persistent WebGL Canvas (kept mounted so switching 3D/Photo never rebuilds WebGL) */}
              <div
                className={`relative z-10 h-full w-full transition-opacity duration-300 ${
                  viewMode === '3d'
                    ? 'opacity-100 pointer-events-auto'
                    : 'opacity-0 pointer-events-none'
                }`}
              >
                <Camera3DShowcase
                  ref={showcaseRef}
                  productId={current.id}
                  productName={current.name}
                  fallbackImage={current.image}
                  autoOrbit={
                    viewMode === '3d' &&
                    !isPausedByUser &&
                    !isStageHovered &&
                    !isDragging3D
                  }
                  reducedMotion={prefersReducedMotion}
                  onAzimuthChange={setLiveAngle}
                  onDragStateChange={handleDragStateChange}
                />
              </div>

              {/* Official EZVIZ Reference Photo Overlay when Photo tab is active */}
              {viewMode === 'photo' ? (
                <div className="absolute inset-0 z-10 flex items-center justify-center p-6">
                  <img
                    src={current.image}
                    alt={current.name}
                    className="h-full w-full object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.72)]"
                  />
                </div>
              ) : null}
            </div>

            {/* Compact 360° Interactive Control Strip (cleanly below the 3D stage) */}
            <div className="mt-1 flex w-full max-w-[500px] flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-300">
              <div className="flex items-center gap-2">
                <span
                  data-testid="live-azimuth-readout"
                  className="font-mono font-semibold text-white tabular-nums"
                >
                  {liveAngle}°
                </span>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-400">
                  Drag to rotate 360°
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {QUICK_ANGLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset.id)}
                    aria-label={`View ${preset.label} angle`}
                    className={`h-7 rounded-md border px-2 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      activePreset === preset.id && viewMode === '3d'
                        ? 'border-sky-300/60 bg-sky-400/20 text-white'
                        : 'border-white/15 bg-[#0C1322]/92 text-slate-300 hover:border-white/40 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('3d');
                    setIsPausedByUser(true);
                    showcaseRef.current?.rotateByDegrees(-45);
                  }}
                  aria-label="Rotate camera left"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-[#0C1322]/92 text-slate-200 transition-colors hover:border-white/40 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('3d');
                    setIsPausedByUser(true);
                    showcaseRef.current?.spinFull360();
                  }}
                  aria-label="Spin camera full 360 degrees"
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-white/15 bg-[#0C1322]/92 px-2 text-[11px] font-medium text-slate-200 transition-colors hover:border-white/40 hover:text-white whitespace-nowrap"
                >
                  <RefreshCw className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>360°</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('3d');
                    setIsPausedByUser(true);
                    showcaseRef.current?.rotateByDegrees(45);
                  }}
                  aria-label="Rotate camera right"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-[#0C1322]/92 text-slate-200 transition-colors hover:border-white/40 hover:text-white"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <div className="ml-1 inline-flex items-center rounded-md border border-white/15 bg-[#0C1322]/92 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    aria-pressed={viewMode === '3d'}
                    aria-label="Interactive 3D view"
                    className={`inline-flex h-6 items-center gap-1 rounded px-1.5 font-medium transition-colors whitespace-nowrap ${
                      viewMode === '3d'
                        ? 'bg-white text-[#070B14]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Box className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>3D</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('photo')}
                    aria-pressed={viewMode === 'photo'}
                    aria-label="Official studio photo view"
                    className={`inline-flex h-6 items-center gap-1 rounded px-1.5 font-medium transition-colors whitespace-nowrap ${
                      viewMode === 'photo'
                        ? 'bg-white text-[#070B14]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <ImageIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>Photo</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Obsidian Studio Product Bar (solid translucent surface — zero backdrop-blur) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.35, ease: CINEMATIC_EASE }}
              className="mt-2.5 flex w-full max-w-[500px] items-center justify-between gap-4 rounded-2xl border border-white/15 bg-[#0C1322]/94 px-4 py-3 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.85)]"
            >
              <div className="relative h-9 min-w-0 flex-1 overflow-hidden">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={`caption-${current.id}`}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 8 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -8 }
                    }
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
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -6 }
                      }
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
                  <ShoppingBag
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Add</span>
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* BOTTOM CINEMATIC RAIL: Quiet Guarantees + 01 H8c Pro / 02 H9c Dual / 03 HB8 (H8B) Selector */}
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
              aria-label="Switch 3D flagship camera model"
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
                    onClick={() => handleSelectModel(idx)}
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

                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-white/15"
                    />

                    {active ? (
                      <motion.span
                        key={`progress-${activeIndex}-${isAutoPlaying ? 'run' : 'hold'}`}
                        aria-hidden="true"
                        initial={{ scaleX: isAutoPlaying ? 0 : 1 }}
                        animate={{ scaleX: 1 }}
                        transition={
                          isAutoPlaying
                            ? {
                                duration: AUTO_ADVANCE_MS / 1000,
                                ease: 'linear',
                              }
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
                    ? 'Resume 3D auto-rotation and spotlight slideshow'
                    : 'Pause 3D auto-rotation and spotlight slideshow'
                }
                aria-pressed={isPausedByUser}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#0C1322]/90 text-slate-200 transition-colors hover:border-white/45 hover:text-white"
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
