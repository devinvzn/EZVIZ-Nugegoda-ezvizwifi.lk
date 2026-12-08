import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Play,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ShopifyProductDetailMedia } from '../../shopify/shopifyUtils';
import { EASE_CINEMATIC, SPRING_SNAPPY } from '../MotionPrimitives';

interface PdpVisualStageProps {
  media: ShopifyProductDetailMedia[];
  productName: string;
  sku: string;
  isAvailable: boolean;
}

export function PdpVisualStage({
  media,
  productName,
  sku,
  isAvailable,
}: PdpVisualStageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});
  const [isZooming, setIsZooming] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Reset active media when switching to another product
  useEffect(() => {
    setActiveIndex(0);
    setBrokenIds({});
    setIsZooming(false);
  }, [sku, media.length]);

  // Lightbox keyboard navigation (Escape, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight' && media.length > 1) {
        setActiveIndex((prev) => (prev + 1) % media.length);
      } else if (e.key === 'ArrowLeft' && media.length > 1) {
        setActiveIndex((prev) => (prev - 1 + media.length) % media.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, media.length]);

  const currentMedia = media[activeIndex] ?? media[0];
  const isImage = currentMedia?.kind === 'image';
  const isBroken = currentMedia ? Boolean(brokenIds[currentMedia.id]) : true;

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isImage || isBroken || prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
    setIsZooming(true);
  };

  const handleStep = (delta: number) => {
    if (media.length <= 1) return;
    setActiveIndex((prev) => (prev + delta + media.length) % media.length);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Main Glassmorphism Display Stage */}
      <div
        data-testid="pdp-visual-stage"
        onMouseMove={handleStageMouseMove}
        onMouseLeave={() => setIsZooming(false)}
        className="group relative aspect-[4/3] w-full overflow-hidden rounded-[28px] border border-white/[0.1] bg-[#081020]/82 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-2xl"
      >
        {/* Top subtle cyan specular edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-cyan-300/45 to-transparent"
        />

        {/* Soft radial cyan ambient studio glow behind product */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: isAvailable
              ? 'radial-gradient(circle at 50% 50%, rgba(34, 211, 238, 0.22) 0%, rgba(14, 165, 233, 0.08) 40%, rgba(5, 8, 15, 0) 74%)'
              : 'radial-gradient(circle at 50% 50%, rgba(148, 163, 184, 0.12) 0%, rgba(5, 8, 15, 0) 70%)',
          }}
        />

        {/* Expand to fullscreen lightbox button */}
        {currentMedia && !isBroken ? (
          <motion.button
            type="button"
            onClick={() => setLightboxOpen(true)}
            whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
            transition={SPRING_SNAPPY}
            aria-label={`Expand ${productName} gallery`}
            data-testid="pdp-open-lightbox-btn"
            className="absolute right-4 top-4 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#05080F]/70 text-slate-200 backdrop-blur-md transition-colors hover:border-cyan-300/70 hover:bg-cyan-300 hover:text-[#05080F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        ) : null}

        {/* Media Crossfade Container */}
        <div className="relative z-10 flex h-full w-full items-center justify-center p-7 sm:p-10">
          <AnimatePresence mode="wait">
            {currentMedia && !isBroken ? (
              <motion.div
                key={currentMedia.id}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }
                }
                animate={{ opacity: 1, scale: 1 }}
                exit={
                  prefersReducedMotion ? undefined : { opacity: 0, scale: 0.98 }
                }
                transition={{ duration: 0.32, ease: EASE_CINEMATIC }}
                className="flex h-full w-full items-center justify-center"
              >
                {currentMedia.kind === 'video' ? (
                  <video
                    src={currentMedia.url}
                    poster={currentMedia.previewUrl}
                    controls
                    playsInline
                    className="h-full max-h-[380px] w-full rounded-2xl object-contain bg-black/50"
                  />
                ) : currentMedia.kind === 'external_video' ? (
                  <iframe
                    src={currentMedia.url}
                    title={currentMedia.alt || `${productName} video`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="h-full w-full rounded-2xl border border-white/10"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={`Open full-screen view of ${currentMedia.alt}`}
                    className="flex h-full w-full cursor-zoom-in items-center justify-center focus-visible:outline-none"
                  >
                    <img
                      src={currentMedia.url}
                      alt={currentMedia.alt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenIds((prev) => ({
                          ...prev,
                          [currentMedia.id]: true,
                        }))
                      }
                      style={
                        isZooming
                          ? {
                              transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                              transform: 'scale(1.48)',
                            }
                          : undefined
                      }
                      className={`max-h-[340px] sm:max-h-[390px] w-auto max-w-full border-0 bg-transparent object-contain select-none transition-transform duration-300 ease-out will-change-transform ${
                        isAvailable
                          ? 'drop-shadow-[0_28px_40px_rgba(0,0,0,0.85)]'
                          : 'opacity-50 grayscale-[35%] drop-shadow-[0_18px_28px_rgba(0,0,0,0.7)]'
                      }`}
                    />
                  </button>
                )}
              </motion.div>
            ) : (
              <div className="flex h-48 w-48 flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.03] text-slate-400">
                <ShieldCheck
                  className="h-11 w-11 text-cyan-300/80"
                  aria-hidden="true"
                />
                <span className="mt-2 font-mono text-xs uppercase tracking-[0.12em]">
                  {sku}
                </span>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Subtle hover zoom cue for images */}
        {isImage && !isBroken && !prefersReducedMotion ? (
          <div className="pointer-events-none absolute bottom-4 left-4 z-20 hidden sm:block">
            <span className="text-[11px] tracking-[0.02em] text-slate-400/85">
              Hover to inspect · Click to expand
            </span>
          </div>
        ) : null}
      </div>

      {/* Horizontal Row of Glassmorphism Thumbnails */}
      {media.length > 1 ? (
        <div
          role="tablist"
          aria-label="Product gallery thumbnails"
          className="flex items-center gap-3 overflow-x-auto pb-1"
        >
          {media.map((item, idx) => {
            const isActive = idx === activeIndex;
            const thumbSrc =
              item.kind === 'image' ? item.url : item.previewUrl;
            return (
              <motion.button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show media ${idx + 1} of ${media.length}: ${item.alt}`}
                data-testid={`pdp-thumb-${idx}`}
                onClick={() => setActiveIndex(idx)}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                transition={SPRING_SNAPPY}
                className={`relative flex h-[74px] w-[88px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border bg-[#0A1120]/80 p-2 backdrop-blur-xl transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                  isActive
                    ? 'border-cyan-300/80 shadow-[0_0_24px_-4px_rgba(34,211,238,0.65),inset_0_1px_0_rgba(165,243,252,0.3)]'
                    : 'border-white/[0.09] opacity-70 hover:border-white/25 hover:opacity-100'
                }`}
              >
                {thumbSrc && !brokenIds[item.id] ? (
                  <img
                    src={thumbSrc}
                    alt={`${item.alt} thumbnail`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenIds((prev) => ({ ...prev, [item.id]: true }))
                    }
                    className="h-full w-full border-0 bg-transparent object-contain"
                  />
                ) : (
                  <ShieldCheck
                    className="h-5 w-5 text-slate-400"
                    aria-hidden="true"
                  />
                )}
                {item.kind !== 'image' ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center bg-[#05080F]/45"
                  >
                    <Play className="h-4 w-4 fill-cyan-300 text-cyan-300" />
                  </span>
                ) : null}
              </motion.button>
            );
          })}
        </div>
      ) : null}

      {/* Fullscreen Dark Glass Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && currentMedia ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${productName} full-screen gallery`}
            data-testid="pdp-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080F]/92 p-4 sm:p-8 backdrop-blur-2xl"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.26, ease: EASE_CINEMATIC }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[28px] border border-white/15 bg-[#0A1120]/90 p-5 sm:p-8 shadow-[0_36px_100px_rgba(0,0,0,0.9)]"
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                <p className="truncate text-sm font-medium text-white">
                  {productName}
                  <span className="ml-2.5 font-mono text-xs text-slate-400 tabular-nums">
                    {activeIndex + 1} / {media.length}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close full-screen gallery"
                  data-testid="pdp-close-lightbox-btn"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-slate-200 transition-colors hover:border-cyan-300 hover:bg-cyan-300 hover:text-[#05080F]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="relative flex min-h-[340px] sm:min-h-[480px] flex-1 items-center justify-center py-6">
                {media.length > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStep(-1)}
                      aria-label="Previous media"
                      className="absolute left-0 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#05080F]/75 text-white transition-colors hover:border-cyan-300 hover:text-cyan-300"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStep(1)}
                      aria-label="Next media"
                      className="absolute right-0 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#05080F]/75 text-white transition-colors hover:border-cyan-300 hover:text-cyan-300"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </>
                ) : null}

                {currentMedia.kind === 'video' ? (
                  <video
                    src={currentMedia.url}
                    poster={currentMedia.previewUrl}
                    controls
                    playsInline
                    className="max-h-[65vh] w-full max-w-3xl rounded-2xl bg-black"
                  />
                ) : currentMedia.kind === 'external_video' ? (
                  <iframe
                    src={currentMedia.url}
                    title={currentMedia.alt}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="h-[60vh] w-full max-w-3xl rounded-2xl border border-white/10"
                  />
                ) : (
                  <img
                    src={currentMedia.url}
                    alt={currentMedia.alt}
                    referrerPolicy="no-referrer"
                    className="max-h-[66vh] w-auto max-w-full border-0 bg-transparent object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.85)]"
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
