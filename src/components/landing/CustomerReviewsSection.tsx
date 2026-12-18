import { ExternalLink, Star } from 'lucide-react';
import { ScrollReveal } from '../MotionPrimitives';

const GOOGLE_REVIEWS_URL =
  'https://www.google.com/maps/place/?q=place_id:ChIJo_28guBb4joREvARmTkFV8o';

interface GoogleReview {
  id: string;
  name: string;
  quote: string;
}

/**
 * Real customer reviews, transcribed verbatim (including original spelling)
 * from this business's own Google Business Profile listing. Do not add,
 * invent, or edit any name or quote here — only copy new ones in from the
 * live Google listing above.
 */
const GOOGLE_REVIEWS: readonly GoogleReview[] = [
  {
    id: 'manjula-thenuwara',
    name: 'Manjula Thenuwara',
    quote:
      'Great experience with EZVIZ WiFi Nugegoda! They helped me choose the right smart security camera for my home, and the pickup process was quick and hassle-free. Original products, reasonable prices, and reliable after-sales support. Definitely recommend checking them out.',
  },
  {
    id: 'gaweshana-artigala',
    name: 'Gaweshana Artigala',
    quote:
      "Excellent service 💯 I took my Ezviz H8c 1080P camera as it showed a fault and I don't know what it is, they clearly explained me the issue, their staff is very professional…",
  },
  {
    id: 'dhanushka-raja',
    name: 'dhanushka raja',
    quote:
      'We had nice and professional service from this GUI Technologies ( EZVIZ Nugegoda) my all business and home secured by ezvuz cameras. Thank you and highly recommended this place for your cctv WiFi camera and smart devices requirement',
  },
  {
    id: 'sinnappan-roney',
    name: 'sinnappan roney',
    quote:
      'This is highly recomended place for your cctv requirment. They fixed to my hotel in nugegoda. And 100% satisfied..',
  },
  {
    id: 'ruban-siva',
    name: 'Ruban Siva',
    quote:
      'This is good place and I know this place for more than 20yrs. Highly recommended for CCTV cameras wifi smart cameras and for CCTV repairs..',
  },
  {
    id: 'kumudu-kariyawasam',
    name: 'Kumudu Kariyawasam',
    quote: 'Very good place for WiFi cameras..',
  },
];

function StarRow() {
  return (
    <div className="flex items-center gap-0.5 text-amber-400" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: GoogleReview }) {
  return (
    <div
      data-testid="google-review-card"
      className="flex h-full flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6"
    >
      <StarRow />
      <p className="flex-1 text-sm leading-relaxed text-slate-300">
        &ldquo;{review.quote}&rdquo;
      </p>
      <div className="flex items-center justify-between gap-3 pt-2 text-sm">
        <span className="font-medium text-white">{review.name}</span>
        <span className="shrink-0 text-xs text-slate-500">Google review</span>
      </div>
    </div>
  );
}

export function CustomerReviewsSection() {
  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative w-full overflow-hidden bg-[#05080F] py-24 sm:py-28 lg:py-32 text-white scroll-mt-20"
    >
      {/* Subtle central cyan atmosphere behind reviews grid */}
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
            Real, verified Google Reviews from customers across Sri Lanka —
            5.0 ★ from 8 reviews.
          </p>
        </ScrollReveal>

        <div
          data-testid="google-reviews-grid"
          className="mx-auto mt-12 grid max-w-[1140px] grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {GOOGLE_REVIEWS.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <a
            href={GOOGLE_REVIEWS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-5 py-2.5 text-sm font-medium text-cyan-300 transition-colors hover:bg-cyan-400/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            View all reviews on Google
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
