import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Product, ProductCategory } from '../../data/products';
import {
  getShowcaseProductHref,
  resolveShowcaseProduct,
  SPOTLIGHT_MATCHERS,
} from '../../utils/landingLogic';
import { EASE_CINEMATIC, ScrollReveal } from '../MotionPrimitives';
import spotlightCameraLeftImg from '../../assets/images/official/h90-dual.png';
import spotlightCameraRightImg from '../../assets/images/official/h8c-pro-4k.png';

/**
 * Easy-to-replace transparent studio camera imports for the Spotlight Banner.
 */
export const SPOTLIGHT_CAMERA_LEFT_URL = spotlightCameraLeftImg;
export const SPOTLIGHT_CAMERA_RIGHT_URL = spotlightCameraRightImg;

interface ProductSpotlightBannerProps {
  products: Product[];
  onInspectProduct: (product: Product) => void;
  onExploreProducts?: (category?: 'all' | ProductCategory) => void;
}

export function ProductSpotlightBanner({
  products,
  onInspectProduct,
  onExploreProducts,
}: ProductSpotlightBannerProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [leftImgError, setLeftImgError] = useState(false);
  const [rightImgError, setRightImgError] = useState(false);

  const dualLensProduct = useMemo(
    () => resolveShowcaseProduct(products, SPOTLIGHT_MATCHERS.dualLens),
    [products]
  );
  const panTiltProduct = useMemo(
    () => resolveShowcaseProduct(products, SPOTLIGHT_MATCHERS.panTilt),
    [products]
  );

  const dualLensHref = getShowcaseProductHref(dualLensProduct, 'dual-bullet');
  const panTiltHref = getShowcaseProductHref(panTiltProduct, 'outdoor-ptz');

  const handleOpenDualLens = () => {
    if (dualLensProduct) {
      onInspectProduct(dualLensProduct);
    } else {
      onExploreProducts?.('dual-bullet');
    }
  };

  const handleOpenPanTilt = () => {
    if (panTiltProduct) {
      onInspectProduct(panTiltProduct);
    } else {
      onExploreProducts?.('outdoor-ptz');
    }
  };

  return (
    <section
      id="spotlight"
      aria-label="EZVIZ Dual-Lens and AI Detection Spotlight"
      className="relative w-full overflow-hidden border-y border-white/[0.06] bg-[#05080F] py-20 sm:py-24 lg:py-28 text-white"
    >
      {/* Vibrant radial cyan/teal ambient glow rising from the bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-x-0 bottom-0 h-[86%]"
          style={{
            background:
              'radial-gradient(ellipse 72% 58% at 50% 102%, rgba(34, 211, 238, 0.36) 0%, rgba(14, 165, 233, 0.16) 44%, rgba(5, 8, 15, 0) 76%)',
          }}
        />
        <div
          className="absolute left-1/2 bottom-0 h-[180px] w-[72%] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(103, 232, 249, 0.28) 0%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="relative flex min-h-[540px] flex-col justify-between lg:min-h-[600px]">
          {/* CENTER STAGE: Massive Editorial Serif Behind Two Angled Studio Cameras */}
          <div className="relative flex flex-1 flex-col items-center justify-center py-10 sm:py-14 lg:py-6">
            {/* Giant Thin Editorial Serif Word Behind Cameras */}
            <ScrollReveal
              distance={18}
              className="pointer-events-none select-none w-full flex items-center justify-center"
            >
              <h2 className="hero-serif-metallic text-center font-light leading-[0.86] tracking-[0.01em] text-[clamp(4.8rem,19.5vw,17rem)]">
                Clarity
              </h2>
            </ScrollReveal>

            {/* Two Sleek Angled Studio Cameras Overlapping the Serif Word */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative flex w-full max-w-[700px] items-center justify-center gap-1 sm:gap-3">
                {/* Left Angled Studio Camera */}
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, x: -30, y: 20, rotate: -14 }
                  }
                  whileInView={{ opacity: 1, x: 0, y: -12, rotate: -10 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.88, ease: EASE_CINEMATIC }}
                  className="pointer-events-auto relative z-20 h-[185px] w-[185px] sm:h-[255px] sm:w-[255px] lg:h-[295px] lg:w-[295px] flex items-center justify-center"
                >
                  <a
                    href={dualLensHref}
                    data-testid="spotlight-dual-lens-image-link"
                    onClick={(e) => {
                      e.preventDefault();
                      handleOpenDualLens();
                    }}
                    aria-label={`View ${dualLensProduct?.name ?? 'EZVIZ Dual-Lens camera'} details`}
                    className="group flex h-full w-full items-center justify-center rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
                  >
                    {!leftImgError ? (
                      <img
                        src={SPOTLIGHT_CAMERA_LEFT_URL}
                        alt="EZVIZ Dual-Lens H90 angled studio view"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() => setLeftImgError(true)}
                        className="h-full w-full object-contain select-none drop-shadow-[0_32px_48px_rgba(0,0,0,0.88)] drop-shadow-[0_0_28px_rgba(34,211,238,0.22)] transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-48 w-48 items-center justify-center rounded-full border border-white/15 bg-white/[0.04]">
                        <ShieldCheck
                          className="h-10 w-10 text-cyan-300"
                          aria-hidden="true"
                        />
                      </div>
                    )}
                  </a>
                </motion.div>

                {/* Right Angled Studio Camera */}
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, x: 30, y: 24, rotate: 14 }
                  }
                  whileInView={{ opacity: 1, x: 0, y: 18, rotate: 8 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{
                    duration: 0.9,
                    delay: 0.08,
                    ease: EASE_CINEMATIC,
                  }}
                  className="pointer-events-auto relative z-30 h-[195px] w-[195px] sm:h-[265px] sm:w-[265px] lg:h-[305px] lg:w-[305px] flex items-center justify-center"
                >
                  <a
                    href={panTiltHref}
                    data-testid="spotlight-pan-tilt-image-link"
                    onClick={(e) => {
                      e.preventDefault();
                      handleOpenPanTilt();
                    }}
                    aria-label={`View ${panTiltProduct?.name ?? 'EZVIZ 360° Pan & Tilt camera'} details`}
                    className="group flex h-full w-full items-center justify-center rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
                  >
                    {!rightImgError ? (
                      <img
                        src={SPOTLIGHT_CAMERA_RIGHT_URL}
                        alt="EZVIZ H8c Pro 4K Pan & Tilt angled studio view"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() => setRightImgError(true)}
                        className="h-full w-full object-contain select-none drop-shadow-[0_36px_52px_rgba(0,0,0,0.92)] drop-shadow-[0_0_32px_rgba(56,189,248,0.22)] transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-48 w-48 items-center justify-center rounded-full border border-white/15 bg-white/[0.04]">
                        <ShieldCheck
                          className="h-10 w-10 text-cyan-300"
                          aria-hidden="true"
                        />
                      </div>
                    )}
                  </a>
                </motion.div>
              </div>
            </div>
          </div>

          {/* FOREGROUND FLOATING SPEC CARDS (Bottom-Left & Bottom-Right) */}
          <div className="relative z-30 mt-6 flex flex-col gap-5 lg:mt-0 lg:flex-row lg:items-end lg:justify-between">
            {/* Bottom-Left Compact Spec Card */}
            <ScrollReveal
              delay={0.08}
              distance={20}
              className="w-full sm:max-w-[330px]"
            >
              <a
                href={dualLensHref}
                data-testid="spotlight-dual-lens-pill"
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenDualLens();
                }}
                aria-label={`Explore ${dualLensProduct?.name ?? 'Ultra-Sharp Dual-Lens Resolution camera'}`}
                className="group flex w-full items-center gap-4 rounded-2xl border border-white/[0.14] bg-[#08101E]/80 p-4 text-left backdrop-blur-2xl transition-all duration-300 hover:border-cyan-300/45 hover:bg-[#0B1628]/90 shadow-[0_24px_56px_-18px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] p-1.5">
                  <img
                    src={SPOTLIGHT_CAMERA_LEFT_URL}
                    alt="EZVIZ Dual-Lens camera thumbnail"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-serif-editorial text-3xl font-light tracking-[-0.02em] text-white tabular-nums leading-none">
                    2K+ / 4K
                  </p>
                  <p className="mt-1.5 text-xs leading-snug text-slate-300/90">
                    Ultra-Sharp Dual-Lens Resolution
                  </p>
                </div>
              </a>
            </ScrollReveal>

            {/* Bottom-Right Glowing Glassmorphism Spec Card */}
            <ScrollReveal
              delay={0.14}
              distance={20}
              className="w-full lg:max-w-[390px]"
            >
              <div className="relative rounded-2xl border border-cyan-300/45 bg-[#091426]/82 p-5 sm:p-6 backdrop-blur-2xl shadow-[0_24px_64px_-16px_rgba(34,211,238,0.28),inset_0_1px_0_rgba(165,243,252,0.22)]">
                <a
                  href={panTiltHref}
                  data-testid="spotlight-pan-tilt-link"
                  onClick={(e) => {
                    e.preventDefault();
                    handleOpenPanTilt();
                  }}
                  aria-label={`Inspect ${panTiltProduct?.name ?? 'AI Detection 360° Pan & Tilt camera'}`}
                  className="group absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-white transition-all duration-200 hover:border-white hover:bg-white hover:text-[#05080F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>

                <p className="text-xs tracking-[0.04em] text-cyan-300/90">
                  AI Detection
                </p>
                <h3 className="mt-1.5 font-serif-editorial text-3xl font-light tracking-[-0.02em] text-white sm:text-[34px] leading-tight">
                  360° Pan &amp; Tilt
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300/90 sm:text-[13px]">
                  On-device human and vehicle recognition locks onto motion
                  automatically while crisp two-way talk lets you speak to
                  visitors from anywhere in real time.
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>

      {/* Subtle luminous horizon line at very bottom of spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-300/55 to-transparent"
      />
    </section>
  );
}
