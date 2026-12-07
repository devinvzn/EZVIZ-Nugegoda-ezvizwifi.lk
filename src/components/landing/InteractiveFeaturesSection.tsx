import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Product, ProductCategory } from '../../data/products';
import {
  getShowcaseProductHref,
  INTERACTIVE_FEATURES,
  InteractiveFeatureTab,
  resolveShowcaseProduct,
} from '../../utils/landingLogic';
import {
  EASE_CINEMATIC,
  ScrollReveal,
  SPRING_SNAPPY,
} from '../MotionPrimitives';

interface InteractiveFeaturesSectionProps {
  products: Product[];
  onInspectProduct: (product: Product) => void;
  onExploreProducts?: (category?: 'all' | ProductCategory) => void;
}

export function InteractiveFeaturesSection({
  products,
  onInspectProduct,
  onExploreProducts,
}: InteractiveFeaturesSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeId, setActiveId] =
    useState<InteractiveFeatureTab['id']>('video-clarity');
  const [imgErrorIds, setImgErrorIds] = useState<Record<string, boolean>>({});

  const activeFeature =
    INTERACTIVE_FEATURES.find((item) => item.id === activeId) ??
    INTERACTIVE_FEATURES[0];

  const matchedProduct = useMemo(
    () =>
      resolveShowcaseProduct(products, {
        preferredHandles: activeFeature.preferredHandles,
        matchKeywords: activeFeature.matchKeywords,
        fallbackCategories: [activeFeature.fallbackCategory],
      }),
    [products, activeFeature]
  );

  const activeTargetHref = getShowcaseProductHref(
    matchedProduct,
    activeFeature.fallbackCategory
  );

  const handleExploreMatching = () => {
    if (matchedProduct) {
      onInspectProduct(matchedProduct);
    } else {
      onExploreProducts?.(activeFeature.fallbackCategory);
    }
  };

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="relative w-full overflow-hidden bg-[#05080F] py-24 sm:py-28 lg:py-32 text-white scroll-mt-20"
    >
      {/* Subtle dark dotted-grid background fading softly into midnight navy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 luxury-dot-grid opacity-55"
        style={{
          maskImage:
            'radial-gradient(ellipse 76% 68% at 50% 50%, black 22%, transparent 82%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 76% 68% at 50% 50%, black 22%, transparent 82%)',
        }}
      />

      {/* Ambient cyan studio aura behind center vertical axis */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(34, 211, 238, 0.2) 0%, rgba(14, 165, 233, 0.06) 52%, transparent 76%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* LEFT COLUMN: Two-Tone Serif Heading + Vertical Interactive Feature Tabs */}
          <ScrollReveal className="lg:col-span-4">
            <h2
              id="features-heading"
              className="font-serif-editorial text-4xl font-light leading-[1.03] tracking-[-0.02em] sm:text-5xl lg:text-[52px]"
            >
              <span className="block text-white">Engineered For</span>
              <span className="block text-slate-400/75">Peace of Mind</span>
            </h2>

            <p className="mt-8 text-xs tracking-[0.14em] text-slate-400 lowercase">
              our features
            </p>

            <div
              role="tablist"
              aria-label="EZVIZ core camera features"
              aria-orientation="vertical"
              className="mt-4 flex flex-col divide-y divide-white/[0.08] border-y border-white/[0.08]"
            >
              {INTERACTIVE_FEATURES.map((feature, idx) => {
                const isActive = feature.id === activeFeature.id;
                return (
                  <button
                    key={feature.id}
                    type="button"
                    role="tab"
                    id={`feature-tab-${feature.id}`}
                    aria-selected={isActive}
                    aria-controls={`feature-panel-${feature.id}`}
                    onClick={() => setActiveId(feature.id)}
                    className={`group relative flex items-center justify-between py-4 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`font-mono text-[11px] tabular-nums transition-colors ${
                          isActive ? 'text-cyan-300' : 'text-slate-600'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span
                        className={`text-base sm:text-lg tracking-[-0.01em] transition-all whitespace-nowrap ${
                          isActive
                            ? 'font-semibold text-white'
                            : 'font-normal text-slate-400 group-hover:text-slate-200'
                        }`}
                      >
                        {feature.label}
                      </span>
                    </div>

                    {isActive ? (
                      <motion.span
                        layoutId="interactive-feature-active-bar"
                        transition={SPRING_SNAPPY}
                        aria-hidden="true"
                        className="h-0.5 w-7 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.9)]"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="h-px w-4 bg-white/15 transition-colors group-hover:bg-white/35"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          {/* CENTER COLUMN: Vertical Studio Camera Accented by Sleek Vertical Cyan Light Glow */}
          <div className="relative flex items-center justify-center py-8 lg:col-span-4 lg:py-6">
            {/* Sleek vertical luminous cyan beam */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-y-8 left-1/2 w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-cyan-300/95 to-transparent shadow-[0_0_18px_rgba(34,211,238,0.85)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-y-4 left-1/2 w-20 -translate-x-1/2 bg-gradient-to-b from-transparent via-cyan-400/35 to-transparent blur-2xl"
            />

            <div className="relative z-10 flex h-[320px] w-[280px] sm:h-[380px] sm:w-[320px] items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeFeature.id}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 18, scale: 0.96 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? undefined
                      : { opacity: 0, y: -14, scale: 0.96 }
                  }
                  transition={{ duration: 0.42, ease: EASE_CINEMATIC }}
                  className="flex h-full w-full items-center justify-center"
                >
                  <a
                    href={activeTargetHref}
                    data-testid="interactive-feature-image-link"
                    onClick={(e) => {
                      e.preventDefault();
                      handleExploreMatching();
                    }}
                    aria-label={`View ${matchedProduct?.name ?? activeFeature.title} product page`}
                    className="group flex h-full w-full items-center justify-center rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
                  >
                    {!imgErrorIds[activeFeature.id] ? (
                      <img
                        src={activeFeature.cameraImageUrl}
                        alt={`${activeFeature.label} — ${activeFeature.title}`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() =>
                          setImgErrorIds((prev) => ({
                            ...prev,
                            [activeFeature.id]: true,
                          }))
                        }
                        className="h-full w-full object-contain select-none drop-shadow-[0_32px_48px_rgba(0,0,0,0.9)] drop-shadow-[0_0_32px_rgba(34,211,238,0.22)] transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-56 w-56 flex-col items-center justify-center rounded-full border border-cyan-300/25 bg-white/[0.04]">
                        <ShieldCheck
                          className="h-10 w-10 text-cyan-300"
                          aria-hidden="true"
                        />
                        <span className="mt-2 text-xs text-slate-300">
                          {activeFeature.label}
                        </span>
                      </div>
                    )}
                  </a>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* RIGHT COLUMN: Glowing Cyan-Bordered Glassmorphism Feature Info Card */}
          <div className="lg:col-span-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={`panel-${activeFeature.id}`}
                role="tabpanel"
                id={`feature-panel-${activeFeature.id}`}
                aria-labelledby={`feature-tab-${activeFeature.id}`}
                data-testid="interactive-feature-card"
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 16 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.34, ease: EASE_CINEMATIC }}
                className="relative overflow-hidden rounded-[26px] border border-cyan-300/45 bg-[#0A1426]/82 p-7 sm:p-8 backdrop-blur-2xl shadow-[0_28px_70px_-20px_rgba(34,211,238,0.26),inset_0_1px_0_rgba(165,243,252,0.24)]"
              >
                {/* Top specular cyan accent rim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent"
                />

                <p className="font-mono text-xs tracking-[0.06em] text-cyan-300/90">
                  {activeFeature.label}
                </p>

                <p
                  data-testid="interactive-feature-keyspec"
                  className="mt-3 font-serif-editorial text-4xl font-light tracking-[-0.02em] text-white sm:text-[42px] leading-[1.04] tabular-nums"
                >
                  {activeFeature.keySpec}
                </p>

                <h3 className="mt-4 text-base font-medium text-slate-100">
                  {activeFeature.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-300/85">
                  {activeFeature.description}
                </p>

                <p className="mt-5 border-t border-white/[0.08] pt-4 font-mono text-[11px] leading-relaxed text-slate-400">
                  {activeFeature.secondarySpec}
                </p>

                <a
                  href={activeTargetHref}
                  data-testid="interactive-feature-cta"
                  onClick={(e) => {
                    e.preventDefault();
                    handleExploreMatching();
                  }}
                  className="group mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white transition-all duration-200 hover:border-cyan-300/70 hover:bg-white hover:text-[#05080F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap"
                >
                  <span>{activeFeature.ctaLabel}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
