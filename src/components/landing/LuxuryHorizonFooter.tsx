import { FormEvent, useState } from 'react';
import { Check, MessageCircle, X } from 'lucide-react';
import { ProductCategory, STORE_INFO } from '../../data/products';
import { validateNewsletterEmail } from '../../utils/landingLogic';
import { FOOTER_PAYMENT_BADGES } from '../../utils/paymentLogic';
import { ScrollReveal } from '../MotionPrimitives';

interface LuxuryHorizonFooterProps {
  onNavigateHome: (section?: string) => void;
  onNavigateProducts: (category?: 'all' | ProductCategory) => void;
  onOpenContact: () => void;
  onOpenLogoKit: () => void;
}

export function LuxuryHorizonFooter({
  onNavigateHome,
  onNavigateProducts,
  onOpenContact,
  onOpenLogoKit,
}: LuxuryHorizonFooterProps) {
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);
  const [activeLegal, setActiveLegal] = useState<'terms' | 'privacy' | null>(
    null
  );

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    const res = validateNewsletterEmail(email);
    if (!res.valid) {
      setErrorMsg(res.error ?? 'Please enter a valid email address.');
      return;
    }
    setErrorMsg(null);
    setSubscribedEmail(res.normalizedEmail);
    setEmail('');
  };

  return (
    <footer
      id="footer-contact"
      className="relative w-full overflow-hidden border-t border-white/[0.08] bg-[#05080F] pt-20 sm:pt-24 text-white"
    >
      {/* Subtle dark dotted-grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 luxury-dot-grid opacity-45"
        style={{
          maskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.45) 68%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.45) 68%, transparent 100%)',
        }}
      />

      {/* Bright cyan/teal ambient horizon glow spanning the entire bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[360px] sm:h-[420px]"
        style={{
          background:
            'radial-gradient(ellipse 92% 56% at 50% 108%, rgba(34, 211, 238, 0.48) 0%, rgba(14, 165, 233, 0.22) 44%, rgba(5, 8, 15, 0) 78%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-cyan-400/20 via-cyan-300/5 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* TOP ROW: Brand Logo + 3 Navigation Columns Left, Newsletter Subscribe Right */}
        <ScrollReveal className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Brand Logo + 3 Clean Navigation Columns */}
          <div className="lg:col-span-7">
            <div className="mb-8 flex flex-col items-start">
              <a
                href="#/"
                data-testid="footer-brand-logo"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome();
                }}
                aria-label="EZVIZ WiFi Nugegoda Home"
                className="inline-flex items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
              >
                <img
                  src="/logo.png"
                  alt="EZVIZ WiFi Nugegoda"
                  className="h-9 w-auto object-contain mix-blend-lighten select-none"
                />
              </a>
              <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-slate-400">
                Genuine EZVIZ smart Wi-Fi, 4G, and dual-lens security cameras
                with local warranty and islandwide Sri Lanka delivery.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
              {/* Column 1: Shop */}
              <div>
                <h3 className="text-xs font-semibold tracking-[0.12em] text-white">
                  Shop
                </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <a
                    href="#/products"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateProducts('all');
                    }}
                    className="transition-colors hover:text-cyan-300"
                  >
                    All Cameras
                  </a>
                </li>
                <li>
                  <a
                    href="#/products/outdoor-ptz"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateProducts('outdoor-ptz');
                    }}
                    className="transition-colors hover:text-cyan-300"
                  >
                    Outdoor Pan &amp; Tilt
                  </a>
                </li>
                <li>
                  <a
                    href="#/products/dual-bullet"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateProducts('dual-bullet');
                    }}
                    className="transition-colors hover:text-cyan-300"
                  >
                    Dual-Lens Series
                  </a>
                </li>
                <li>
                  <a
                    href="#/products/solar-battery"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateProducts('solar-battery');
                    }}
                    className="transition-colors hover:text-cyan-300"
                  >
                    Solar &amp; Battery Kits
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 2: Support */}
            <div>
              <h3 className="text-xs font-semibold tracking-[0.12em] text-white">
                Support
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <a
                    href="#advantages"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome('advantages');
                    }}
                    className="transition-colors hover:text-cyan-300"
                  >
                    2-Year Local Warranty
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome('features');
                    }}
                    className="transition-colors hover:text-cyan-300"
                  >
                    Camera Features
                  </a>
                </li>
                <li>
                  <a
                    href="#reviews"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome('reviews');
                    }}
                    className="transition-colors hover:text-cyan-300"
                  >
                    Customer Reviews
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenLogoKit}
                    className="text-left transition-colors hover:text-cyan-300"
                  >
                    Brand Logo Kit
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Contact Us */}
            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-semibold tracking-[0.12em] text-white">
                Contact Us
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li className="leading-snug text-slate-300">
                  {STORE_INFO.addressLine1}
                </li>
                <li>
                  <a
                    href={`tel:${STORE_INFO.displayPhone.replace(/\s+/g, '')}`}
                    className="font-mono text-xs sm:text-sm tabular-nums transition-colors hover:text-cyan-300"
                  >
                    {STORE_INFO.displayPhone}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${STORE_INFO.email}`}
                    className="transition-colors hover:text-cyan-300"
                  >
                    {STORE_INFO.email}
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenContact}
                    className="text-left text-cyan-300 transition-colors hover:text-white"
                  >
                    WhatsApp Sales Desk
                  </button>
                </li>
              </ul>
            </div>
            </div>
          </div>

          {/* Right: Newsletter Subscription Block */}
          <div className="lg:col-span-5 lg:pl-4">
            <h3 className="font-serif-editorial text-3xl font-light leading-tight tracking-[-0.01em] text-white sm:text-[34px]">
              Subscribe to get Our Newsletter
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
              Receive new EZVIZ 4K camera launches, firmware tips, and seasonal
              Nugegoda showroom offers.
            </p>

            <form
              onSubmit={handleSubscribe}
              noValidate
              className="mt-6"
              aria-label="Newsletter subscription"
            >
              <label htmlFor="horizon-newsletter-email" className="sr-only">
                Email address
              </label>
              <div className="flex w-full items-center rounded-full bg-white p-1.5 shadow-[0_14px_38px_-12px_rgba(34,211,238,0.28)] focus-within:ring-2 focus-within:ring-cyan-300">
                <input
                  id="horizon-newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  className="min-w-0 flex-1 bg-transparent px-4 py-2 text-sm text-[#05080F] placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-full bg-[#05080F] px-5 py-2 text-xs font-medium tracking-[0.02em] text-white transition-colors duration-200 hover:bg-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 whitespace-nowrap"
                >
                  Subscribe
                </button>
              </div>

              {errorMsg ? (
                <p
                  role="alert"
                  data-testid="newsletter-error"
                  className="mt-2.5 pl-4 text-xs text-rose-300"
                >
                  {errorMsg}
                </p>
              ) : null}

              {subscribedEmail ? (
                <p
                  role="status"
                  data-testid="newsletter-success"
                  className="mt-2.5 flex items-center gap-2 pl-4 text-xs text-cyan-300"
                >
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Subscribed {subscribedEmail} for EZVIZ WiFi.lk updates.
                  </span>
                </p>
              ) : null}
            </form>
          </div>
        </ScrollReveal>

        {/* Optional expandable inline Terms / Privacy note so legal links work cleanly */}
        {activeLegal ? (
          <div className="mt-8 flex items-start justify-between gap-4 rounded-2xl border border-white/12 bg-[#0A1324]/85 px-5 py-4 text-xs leading-relaxed text-slate-300 backdrop-blur-xl">
            <p>
              {activeLegal === 'terms'
                ? 'Terms of Service: All EZVIZ cameras supplied by EZVIZ WiFi.lk (75A Mirihana Rd, Nugegoda) include an official 2-year local hardware replacement warranty against manufacturing defects. Same-day Colombo dispatch applies to confirmed orders placed before 3:00 PM.'
                : 'Privacy Policy: We use your contact details solely to process orders, schedule certified installations, and send product updates when requested. Camera cloud footage remains encrypted inside your private EZVIZ account.'}
            </p>
            <button
              type="button"
              onClick={() => setActiveLegal(null)}
              aria-label="Close legal summary"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 text-slate-300 hover:border-white/40 hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        {/* THIN HORIZONTAL DIVIDER ROW: Copyright + Terms/Privacy Left, Payment Methods Center, Social Icons Right */}
        <div className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-white/[0.1] py-6 text-xs text-slate-400 lg:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 lg:justify-start">
            <span className="text-slate-300">© 2026 EZVIZ WiFi.lk</span>
            <button
              type="button"
              onClick={() =>
                setActiveLegal((prev) => (prev === 'terms' ? null : 'terms'))
              }
              className="transition-colors hover:text-white"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveLegal((prev) =>
                  prev === 'privacy' ? null : 'privacy'
                )
              }
              className="transition-colors hover:text-white"
            >
              Privacy
            </button>
          </div>

          {/* Subtle Monochrome Glassmorphism Payment Methods Row */}
          <div
            data-testid="footer-payment-methods"
            aria-label="Supported payment and fulfillment methods"
            className="flex flex-wrap items-center justify-center gap-1.5"
          >
            {FOOTER_PAYMENT_BADGES.map((method) => (
              <span
                key={method}
                className={`inline-flex items-center rounded-md border px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.06em] backdrop-blur-md transition-colors duration-200 ${
                  method === 'KOKO'
                    ? 'border-cyan-300/30 bg-cyan-400/[0.07] text-cyan-200/90 hover:border-cyan-300/50 hover:text-white'
                    : 'border-white/[0.09] bg-white/[0.03] text-slate-300/85 hover:border-white/25 hover:text-white'
                }`}
              >
                {method}
              </span>
            ))}
          </div>

          {/* Minimalist Social Media Icons */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenContact}
              aria-label="Contact EZVIZ WiFi.lk on WhatsApp"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-slate-300 transition-all duration-200 hover:border-cyan-300/60 hover:bg-white/[0.1] hover:text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
            </button>
            <a
              href="https://www.instagram.com/ezvizglobal/"
              target="_blank"
              rel="noreferrer"
              aria-label="EZVIZ on Instagram"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-slate-300 transition-all duration-200 hover:border-cyan-300/60 hover:bg-white/[0.1] hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                <circle cx="12" cy="12" r="4.2" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
              </svg>
            </a>
            <a
              href="https://www.facebook.com/EZVIZGlobal/"
              target="_blank"
              rel="noreferrer"
              aria-label="EZVIZ on Facebook"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-slate-300 transition-all duration-200 hover:border-cyan-300/60 hover:bg-white/[0.1] hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M15 3h-3a4 4 0 0 0-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2V3Z" />
              </svg>
            </a>
            <a
              href="https://www.youtube.com/@EZVIZGlobal"
              target="_blank"
              rel="noreferrer"
              aria-label="EZVIZ on YouTube"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-slate-300 transition-all duration-200 hover:border-cyan-300/60 hover:bg-white/[0.1] hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <rect x="2.5" y="5" width="19" height="14" rx="4" />
                <polygon
                  points="10,9.5 15.5,12 10,14.5"
                  fill="currentColor"
                  stroke="none"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* BOTTOM CENTERPIECE: Massive Translucent Silver/White Editorial Serif Brand Typography */}
      <div className="relative z-10 mx-auto mt-4 max-w-[1360px] overflow-hidden px-4 pb-6 sm:pb-8 text-center select-none">
        <p
          aria-hidden="true"
          className="horizon-serif-wordmark font-light leading-[0.84] tracking-[-0.03em] text-[clamp(3.6rem,15.5vw,13.8rem)] whitespace-nowrap"
        >
          EZVIZ WiFi
        </p>
      </div>
    </footer>
  );
}
