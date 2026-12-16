import { useEffect, useState } from 'react';
import { ExternalLink, Star } from 'lucide-react';
import { ScrollReveal } from '../MotionPrimitives';
import {
  checkElfsightWidgetAvailable,
  ELFSIGHT_GOOGLE_REVIEWS_CLASS,
  ELFSIGHT_GOOGLE_REVIEWS_WIDGET_ID,
  ElfsightDomLike,
  ensureElfsightScript,
} from '../../utils/elfsightHost';

const GOOGLE_REVIEWS_URL =
  'https://www.google.com/maps/place/?q=place_id:ChIJo_28guBb4joREvARmTkFV8o';

export function CustomerReviewsSection() {
  const [elfsightActive, setElfsightActive] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    let cancelled = false;

    checkElfsightWidgetAvailable(ELFSIGHT_GOOGLE_REVIEWS_WIDGET_ID).then(
      (result) => {
        if (cancelled) return;
        setChecked(true);
        if (result.available) {
          setElfsightActive(true);
          ensureElfsightScript(document as unknown as ElfsightDomLike);
        }
      }
    );

    return () => {
      cancelled = true;
    };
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

        {elfsightActive ? (
          /* Live Elfsight Google Reviews Widget (rendered automatically once the widget is available) */
          <div
            data-testid="elfsight-google-reviews-container"
            className="mx-auto mt-12 flex w-full max-w-[1140px] justify-center"
          >
            <div
              className={`${ELFSIGHT_GOOGLE_REVIEWS_CLASS} w-full`}
              data-elfsight-app-lazy
            />
          </div>
        ) : checked ? (
          /*
           * Honest fallback only: never invent reviewer names or quotes here.
           * When the embedded widget can't load (e.g. Elfsight's monthly view
           * cap is reached), send visitors straight to the real, live Google
           * reviews for this business instead of fabricating testimonials.
           */
          <div
            data-testid="reviews-fallback"
            className="mx-auto mt-12 flex max-w-xl flex-col items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center"
          >
            <div
              className="flex items-center gap-1 text-amber-400"
              aria-hidden="true"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              Our reviews widget is temporarily unavailable. See our genuine,
              verified customer reviews directly on Google.
            </p>
            <a
              href={GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-5 py-2.5 text-sm font-medium text-cyan-300 transition-colors hover:bg-cyan-400/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              View our Google Reviews
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
