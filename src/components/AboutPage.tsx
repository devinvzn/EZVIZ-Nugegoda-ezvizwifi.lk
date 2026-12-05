import { MouseEvent, useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowRight, Headphones, ShieldCheck, Truck } from 'lucide-react';
import {
  ABOUT_SHOWCASE_IMAGE_URL,
  ABOUT_TRUST_METRICS,
  ABOUT_WHY_CHOOSE_FEATURES,
  formatAnimatedMetricValue,
  TrustMetricItem,
  WhyChooseFeature,
} from '../utils/aboutLogic';

const CINEMATIC_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface AboutPageProps {
  onExploreCameras: () => void;
}

function TrustMetricCard({
  metric,
  index,
  prefersReducedMotion,
}: {
  metric: TrustMetricItem;
  index: number;
  prefersReducedMotion: boolean;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(cardRef, { once: true, amount: 0.35 });
  const [displayValue, setDisplayValue] = useState<string>(
    prefersReducedMotion ? metric.display : formatAnimatedMetricValue(metric, 0)
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayValue(metric.display);
      return;
    }
    if (!inView) return;

    let frameId = 0;
    const durationMs = 1100;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      setDisplayValue(formatAnimatedMetricValue(metric, progress));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [inView, metric, prefersReducedMotion]);

  return (
    <motion.div
      ref={cardRef}
      data-testid={`about-metric-${metric.id}`}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{
        duration: 0.65,
        delay: prefersReducedMotion ? 0 : index * 0.08,
        ease: CINEMATIC_EASE,
      }}
      className="group relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#091120]/78 px-5 py-7 sm:px-6 sm:py-8 backdrop-blur-xl transition-all duration-300 hover:border-cyan-300/45 hover:bg-[#0B1528]/88 hover:shadow-[0_20px_50px_-16px_rgba(34,211,238,0.22),inset_0_1px_0_rgba(165,243,252,0.18)]"
    >
      {/* Subtle top cyan edge glow on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <p className="font-serif-editorial text-4xl font-light leading-none tracking-[-0.02em] text-white tabular-nums sm:text-[46px]">
        <span className="bg-gradient-to-b from-white via-cyan-50 to-cyan-200/85 bg-clip-text text-transparent">
          {displayValue}
        </span>
      </p>
      <h3 className="mt-3 text-xs sm:text-[13px] font-normal leading-snug text-slate-400 transition-colors duration-200 group-hover:text-slate-200">
        {metric.label}
      </h3>
    </motion.div>
  );
}

function WhyChooseSpotlightCard({
  feature,
  index,
  prefersReducedMotion,
}: {
  feature: WhyChooseFeature;
  index: number;
  prefersReducedMotion: boolean;
}) {
  const [spotlight, setSpotlight] = useState({ x: 0, y: 0, active: false });

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const renderIcon = () => {
    switch (feature.id) {
      case 'authentic':
        return <ShieldCheck className="h-5 w-5 text-cyan-300" aria-hidden="true" />;
      case 'support':
        return <Headphones className="h-5 w-5 text-cyan-300" aria-hidden="true" />;
      case 'shipping':
        return <Truck className="h-5 w-5 text-cyan-300" aria-hidden="true" />;
    }
  };

  return (
    <motion.article
      data-testid={`about-feature-${feature.id}`}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.65,
        delay: prefersReducedMotion ? 0 : index * 0.09,
        ease: CINEMATIC_EASE,
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => {
        if (!prefersReducedMotion) {
          setSpotlight((prev) => ({ ...prev, active: true }));
        }
      }}
      onMouseLeave={() => setSpotlight((prev) => ({ ...prev, active: false }))}
      className="group relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-white/[0.09] bg-[#091120]/82 p-7 sm:p-8 backdrop-blur-2xl transition-colors duration-300 hover:border-cyan-300/35 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)]"
    >
      {/* Mouse-tracking cyan spotlight glow along card surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spotlight.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${spotlight.x}px ${spotlight.y}px, rgba(34, 211, 238, 0.16), rgba(14, 165, 233, 0.05) 45%, transparent 72%)`,
        }}
      />
      {/* Subtle border highlight ring following cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[24px] transition-opacity duration-300"
        style={{
          opacity: spotlight.active ? 1 : 0,
          boxShadow: 'inset 0 0 0 1px rgba(103, 232, 249, 0.28)',
        }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-300/25 bg-cyan-400/10 shadow-[0_0_24px_rgba(34,211,238,0.16)] transition-transform duration-300 group-hover:scale-105 group-hover:border-cyan-300/45">
            {renderIcon()}
          </div>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-cyan-300/75">
            0{index + 1}
          </span>
        </div>

        <h3 className="mt-6 font-serif-editorial text-[26px] font-light leading-tight tracking-[-0.015em] text-white sm:text-[28px]">
          {feature.title}
        </h3>

        <p className="mt-3.5 text-sm leading-relaxed text-slate-400 transition-colors duration-200 group-hover:text-slate-300">
          {feature.description}
        </p>
      </div>

      <div className="relative z-10 mt-7 flex items-center gap-2 border-t border-white/[0.07] pt-4 text-[11.5px] font-medium tracking-[0.04em] text-cyan-200/85">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.9)]"
        />
        <span>{feature.detail}</span>
      </div>
    </motion.article>
  );
}

export function AboutPage({ onExploreCameras }: AboutPageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [imgError, setImgError] = useState(false);

  return (
    <div
      data-testid="about-page"
      className="relative min-h-screen overflow-hidden bg-[#05080F] text-white"
    >
      {/* Subtle full-page dotted-grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 luxury-dot-grid opacity-50"
      />

      {/* Top breathing cyan radial ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px] overflow-hidden"
      >
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  scale: [1, 1.08, 1],
                  opacity: [0.82, 1, 0.82],
                }
          }
          transition={{
            duration: 9.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="mx-auto -mt-36 h-[520px] w-[860px] max-w-[140vw] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(34, 211, 238, 0.2) 0%, rgba(14, 165, 233, 0.1) 42%, transparent 74%)',
          }}
        />
      </div>

      {/* 1. EDITORIAL HERO HEADER */}
      <section
        aria-labelledby="about-hero-heading"
        className="relative z-10 mx-auto max-w-[1160px] px-4 pb-16 pt-32 text-center sm:px-6 sm:pb-20 sm:pt-36 lg:px-8 lg:pt-40"
      >
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: CINEMATIC_EASE }}
          className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-cyan-300/90"
        >
          EZVIZ WiFi.lk • Sri Lanka
        </motion.p>

        <h1
          id="about-hero-heading"
          className="mt-5 font-serif-editorial text-5xl font-light leading-[1.02] tracking-[-0.025em] sm:text-6xl lg:text-[74px]"
        >
          <span className="block overflow-hidden pb-1">
            <motion.span
              className="block text-white"
              initial={
                prefersReducedMotion
                  ? false
                  : { y: '108%', opacity: 0 }
              }
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.82, delay: 0.08, ease: CINEMATIC_EASE }}
            >
              Securing Homes
            </motion.span>
          </span>
          <span className="block overflow-hidden pb-2">
            <motion.span
              className="block text-slate-400/90"
              initial={
                prefersReducedMotion
                  ? false
                  : { y: '108%', opacity: 0 }
              }
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.86, delay: 0.18, ease: CINEMATIC_EASE }}
            >
              Smarter.
            </motion.span>
          </span>
        </h1>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.3, ease: CINEMATIC_EASE }}
          className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-slate-300/85 sm:text-base"
        >
          Bringing authentic EZVIZ smart Wi-Fi, 4G, and dual-lens security
          solutions to modern homes, residences, and businesses across Sri
          Lanka—backed by genuine hardware assurance and local engineering
          care.
        </motion.p>
      </section>

      {/* 2. BRAND STORY SPLIT SECTION */}
      <section
        aria-labelledby="about-story-heading"
        className="relative z-10 mx-auto max-w-[1160px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: Dark Glassmorphism Visual Frame */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: CINEMATIC_EASE }}
            className="relative lg:col-span-6"
          >
            {/* Ambient cyan halo behind frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-[40px] blur-3xl opacity-75"
              style={{
                background:
                  'radial-gradient(circle at 48% 52%, rgba(34, 211, 238, 0.18) 0%, rgba(14, 116, 144, 0.08) 48%, transparent 74%)',
              }}
            />

            <div className="group relative overflow-hidden rounded-[28px] border border-white/[0.11] bg-[#08101E]/85 p-3 sm:p-4 backdrop-blur-2xl shadow-[0_32px_76px_-20px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.12)]">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#04070D]">
                {!imgError ? (
                  <img
                    src={ABOUT_SHOWCASE_IMAGE_URL}
                    alt="EZVIZ smart Wi-Fi and dual-lens security cameras studio showcase"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#060B15] text-center">
                    <ShieldCheck
                      className="h-12 w-12 text-cyan-300/80"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-sm text-slate-300">
                      EZVIZ Smart Security Hardware
                    </p>
                  </div>
                )}
                {/* Subtle studio edge vignette */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05080F]/55 via-transparent to-cyan-300/[0.04]"
                />
              </div>
            </div>
          </motion.div>

          {/* Right: Editorial Brand Story Copy */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, delay: 0.12, ease: CINEMATIC_EASE }}
            className="lg:col-span-6"
          >
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-300/90">
              OUR STORY
            </p>
            <h2
              id="about-story-heading"
              className="mt-3.5 font-serif-editorial text-4xl font-light leading-[1.06] tracking-[-0.02em] text-white sm:text-5xl"
            >
              Built on Trust &amp; Clarity.
            </h2>

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-300/85 sm:text-[15px] sm:leading-[1.75]">
              <p>
                EZVIZ WiFi.lk was founded in Nugegoda with a simple standard:
                homeowners and businesses in Sri Lanka deserve effortless smart
                security without grey-market uncertainty. Every camera we
                supply—from 4K pan-and-tilt outdoor units to solar 4G and
                dual-lens models—is sourced directly as genuine, factory-sealed
                hardware verified for local warranty protection.
              </p>
              <p>
                Beyond the box, our specialists stay with you from selecting the
                right focal lens and storage capacity to configuring smart human
                alerts in the EZVIZ app. Whether you are picking up from our
                showroom or ordering across the island, we combine technical
                clarity with dependable islandwide dispatch.
              </p>
            </div>

            <div className="mt-8 h-px w-full bg-gradient-to-r from-cyan-300/35 via-white/10 to-transparent" />
            <p className="mt-4 font-mono text-xs tracking-[0.06em] text-slate-400">
              75A Mirihana Road, Nugegoda • Serving All 25 Districts Across Sri
              Lanka
            </p>
          </motion.div>
        </div>
      </section>

      {/* 3. ANIMATED TRUST METRICS STRIP */}
      <section
        aria-labelledby="about-metrics-heading"
        className="relative z-10 mx-auto max-w-[1160px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
      >
        <h2 id="about-metrics-heading" className="sr-only">
          Why Buy Genuine EZVIZ Security Cameras in Sri Lanka
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {ABOUT_TRUST_METRICS.map((metric, index) => (
            <TrustMetricCard
              key={metric.id}
              metric={metric}
              index={index}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </section>

      {/* 4. "WHY CHOOSE EZVIZ WiFi.lk" 3-CARD FEATURE GRID */}
      <section
        aria-labelledby="about-why-heading"
        className="relative z-10 mx-auto max-w-[1160px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: CINEMATIC_EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2
            id="about-why-heading"
            className="font-serif-editorial text-4xl font-light leading-[1.06] tracking-[-0.02em] sm:text-5xl lg:text-[54px]"
          >
            <span className="text-white">Why Choose </span>
            <span className="text-slate-400/90">Us.</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-[15px]">
            Dedicated EZVIZ expertise engineered around authenticity, clarity,
            and dependable nationwide support.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {ABOUT_WHY_CHOOSE_FEATURES.map((feature, index) => (
            <WhyChooseSpotlightCard
              key={feature.id}
              feature={feature}
              index={index}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </section>

      {/* 5. CLOSING CTA BANNER */}
      <section
        aria-labelledby="about-cta-heading"
        className="relative z-10 mx-auto max-w-[1160px] px-4 pb-24 pt-6 sm:px-6 sm:pb-28 lg:px-8"
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.72, ease: CINEMATIC_EASE }}
          className="relative overflow-hidden rounded-[30px] border border-cyan-300/22 bg-[#08101E]/85 px-6 py-12 text-center backdrop-blur-2xl shadow-[0_32px_80px_-20px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.12)] sm:px-12 sm:py-16"
        >
          {/* Ambient cyan radial studio glow inside CTA banner */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-72 w-[560px] max-w-full rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(34, 211, 238, 0.22) 0%, rgba(14, 165, 233, 0.08) 48%, transparent 76%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/55 to-transparent"
          />

          <div className="relative z-10 mx-auto max-w-xl">
            <h2
              id="about-cta-heading"
              className="font-serif-editorial text-3xl font-light leading-[1.08] tracking-[-0.02em] text-white sm:text-5xl"
            >
              Ready to Upgrade Your Security?
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300/85 sm:text-[15px]">
              Explore authentic EZVIZ outdoor pan-and-tilt, dual-lens, and solar
              4G cameras in stock for fast delivery across Sri Lanka.
            </p>

            <motion.button
              type="button"
              data-testid="about-explore-cameras-btn"
              whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              onClick={onExploreCameras}
              className="group mt-8 inline-flex items-center gap-2.5 rounded-full border border-cyan-300/55 bg-gradient-to-r from-cyan-400/22 via-sky-400/22 to-cyan-300/22 px-7 py-3.5 text-sm font-medium tracking-[0.02em] text-white shadow-[0_0_32px_rgba(34,211,238,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-200 hover:border-cyan-200/80 hover:from-cyan-400/32 hover:via-sky-400/32 hover:to-cyan-300/32 hover:shadow-[0_0_44px_rgba(34,211,238,0.42)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              <span>Explore Cameras</span>
              <ArrowRight
                className="h-4 w-4 text-cyan-200 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </motion.button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
