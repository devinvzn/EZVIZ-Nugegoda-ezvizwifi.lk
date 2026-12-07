import { useEffect } from 'react';
import { ScrollReveal } from '../MotionPrimitives';
import {
  ELFSIGHT_GOOGLE_REVIEWS_CLASS,
  ElfsightDomLike,
  ensureElfsightScript,
} from '../../utils/elfsightHost';

export function CustomerReviewsSection() {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    ensureElfsightScript(document as unknown as ElfsightDomLike);
  }, []);

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative w-full overflow-hidden bg-[#05080F] py-24 sm:py-28 lg:py-32 text-white scroll-mt-20"
    >
      {/* Subtle central cyan atmosphere behind reviews widget */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(34, 211, 238, 0.12) 0%, rgba(14, 116, 144, 0.04) 50%, transparent 75%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Serif Heading */}
        <ScrollReveal className="mx-auto max-w-2xl text-center">
          <h2
            id="reviews-heading"
            className="font-serif-editorial text-4xl font-light leading-[1.06] tracking-[-0.02em] text-white sm:text-5xl lg:text-[56px]"
          >
            Buyers On{' '}
            <span className="text-slate-300/80">Our Products</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Verified Google Reviews from homeowners, architects, and businesses
            securing their properties across Sri Lanka with EZVIZ Wi-Fi cameras.
          </p>
        </ScrollReveal>

        {/* Live Elfsight Google Reviews Widget (kept connected via persistent home-storefront) */}
        <div
          data-testid="elfsight-google-reviews-container"
          className="mx-auto mt-12 flex w-full max-w-[1140px] justify-center"
        >
          <div
            className={`${ELFSIGHT_GOOGLE_REVIEWS_CLASS} w-full`}
            data-elfsight-app-lazy
          />
        </div>
      </div>
    </section>
  );
}
