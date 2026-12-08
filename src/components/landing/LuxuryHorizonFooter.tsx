import { FormEvent, useState } from 'react';
import { Check } from 'lucide-react';
import { ProductCategory, STORE_INFO } from '../../data/products';
import {
  LEGAL_POLICY_LINKS,
  LegalPolicyPageId,
  OFFICIAL_BUSINESS_INFO,
} from '../../data/legalPolicies';
import { validateNewsletterEmail } from '../../utils/landingLogic';
import { PaymentBadgesStrip } from '../PaymentBadgesStrip';
import {
  FacebookBrandIcon,
  InstagramBrandIcon,
  OFFICIAL_SOCIAL_LINKS,
  WhatsAppBrandIcon,
  YouTubeBrandIcon,
} from '../SocialBrandIcons';
import { ScrollReveal } from '../MotionPrimitives';

interface LuxuryHorizonFooterProps {
  onNavigateHome: (section?: string) => void;
  onNavigateProducts: (category?: 'all' | ProductCategory) => void;
  onNavigatePolicy: (policy: LegalPolicyPageId) => void;
  onOpenContact: () => void;
  onOpenLogoKit: () => void;
}

export function LuxuryHorizonFooter({
  onNavigateHome,
  onNavigateProducts,
  onNavigatePolicy,
  onOpenContact,
  onOpenLogoKit,
}: LuxuryHorizonFooterProps) {
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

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

      <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* TOP ROW: Brand Logo + 4 Navigation Columns Left, Newsletter Subscribe Right */}
        <ScrollReveal className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Brand Logo + 4 Clean Navigation Columns */}
          <div className="lg:col-span-8">
            <div className="mb-8 flex flex-col items-start">
              <a
                href="#/"
                data-testid="footer-brand-logo"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome();
                }}
                aria-label="EZVIZWIFI Nugegoda Home"
                className="inline-flex items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
              >
                <img
                  src="/logo.png"
                  alt="EZVIZWIFI Nugegoda"
                  className="h-9 w-auto object-contain mix-blend-lighten select-none"
                />
              </a>
              <p className="mt-2.5 max-w-md text-xs leading-relaxed text-slate-400">
                {OFFICIAL_BUSINESS_INFO.businessName} — Genuine EZVIZ smart
                Wi-Fi, 4G, and dual-lens security cameras with 2-Year Warranty
                and islandwide Sri Lanka delivery.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 sm:gap-6">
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
                      href="#/products?category=outdoor-ptz"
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
                      href="#/products?category=dual-bullet"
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
                      href="#/products?category=solar-battery"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateProducts('solar-battery');
                      }}
                      className="transition-colors hover:text-cyan-300"
                    >
                      Solar &amp; Battery Kits
                    </a>
                  </li>
                  <li>
                    <a
                      href="#/products?category=memory-cards"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateProducts('memory-cards');
                      }}
                      className="transition-colors hover:text-cyan-300"
                    >
                      Memory Cards
                    </a>
                  </li>
                </ul>
              </div>

              {/* Column 2: Policies */}
              <div data-testid="footer-policies-column">
                <h3 className="text-xs font-semibold tracking-[0.12em] text-white">
                  Policies
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                  {LEGAL_POLICY_LINKS.map((policyLink) => (
                    <li key={policyLink.id}>
                      <a
                        href={policyLink.path}
                        data-testid={`footer-policy-${policyLink.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigatePolicy(policyLink.id);
                        }}
                        className="transition-colors hover:text-cyan-300"
                      >
                        {policyLink.footerLabel}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 3: Support */}
              <div>
                <h3 className="text-xs font-semibold tracking-[0.12em] text-white">
                  Support
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                  <li>
                    <a
                      href="/refund-policy"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigatePolicy('refund-policy');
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

              {/* Column 4: Contact Us */}
              <div data-testid="footer-contact-column">
                <h3 className="text-xs font-semibold tracking-[0.12em] text-white">
                  Contact Us
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                  <li className="font-medium leading-snug text-white">
                    {OFFICIAL_BUSINESS_INFO.businessName}
                  </li>
                  <li className="leading-snug text-slate-300">
                    {OFFICIAL_BUSINESS_INFO.addressShort}
                  </li>
                  <li>
                    <a
                      href={OFFICIAL_BUSINESS_INFO.phoneTelHref}
                      data-testid="footer-phone-link"
                      className="font-mono text-xs sm:text-sm tabular-nums text-slate-200 transition-colors hover:text-cyan-300"
                    >
                      {OFFICIAL_BUSINESS_INFO.phoneLocal}
                    </a>
                  </li>
                  <li>
                    <a
                      href={OFFICIAL_BUSINESS_INFO.emailHref}
                      data-testid="footer-email-link"
                      className="break-all transition-colors hover:text-cyan-300"
                    >
                      {OFFICIAL_BUSINESS_INFO.email}
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={onOpenContact}
                      data-testid="footer-whatsapp-text-btn"
                      className="whitespace-nowrap text-left text-[13px] text-cyan-300 transition-colors hover:text-white"
                    >
                      WhatsApp · {STORE_INFO.displayPhone}
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Right: Newsletter Subscription Block */}
          <div className="lg:col-span-4 lg:pl-2">
            <h3 className="font-serif-editorial text-3xl font-light leading-tight tracking-[-0.01em] text-white sm:text-[32px]">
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
                  placeholder="Enter your email"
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

        {/* THIN HORIZONTAL DIVIDER ROW: Copyright + Policy Links Left, Payment Methods Center, Social Icons Right */}
        <div className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-white/[0.1] py-6 text-xs text-slate-400 xl:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 xl:justify-start">
            <span className="text-slate-300">
              © 2026 {OFFICIAL_BUSINESS_INFO.businessName}
            </span>
            <a
              href="/refund-policy"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePolicy('refund-policy');
              }}
              className="transition-colors hover:text-white"
            >
              Refund Policy
            </a>
            <a
              href="/privacy-policy"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePolicy('privacy-policy');
              }}
              className="transition-colors hover:text-white"
            >
              Privacy
            </a>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePolicy('terms');
              }}
              className="transition-colors hover:text-white"
            >
              Terms
            </a>
          </div>

          {/* Refined Non-Interactive Dark-Glass Payment Trust Badges */}
          <PaymentBadgesStrip
            variant="footer"
            testId="footer-payment-methods"
            ariaLabel="Supported payment and fulfillment methods"
          />

          {/* Official Full-Color Social Media Logos */}
          <div
            data-testid="footer-social-icons"
            className="flex items-center gap-2.5"
          >
            <button
              type="button"
              onClick={onOpenContact}
              data-testid="footer-whatsapp-btn"
              aria-label="Contact EZVIZ WiFi.lk on WhatsApp"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#25D366]/65 hover:bg-[#25D366]/12 hover:shadow-[0_0_20px_rgba(37,211,102,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              <WhatsAppBrandIcon className="h-[19px] w-[19px]" />
            </button>
            <a
              href={OFFICIAL_SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="footer-instagram-link"
              aria-label="EZVIZ on Instagram"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E1306C]/65 hover:bg-[#E1306C]/12 hover:shadow-[0_0_20px_rgba(225,48,108,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              <InstagramBrandIcon className="h-[19px] w-[19px]" />
            </a>
            <a
              href={OFFICIAL_SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="footer-facebook-link"
              aria-label="Follow EZVIZ WiFi.lk on Facebook"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1877F2]/70 hover:bg-[#1877F2]/14 hover:shadow-[0_0_20px_rgba(24,119,242,0.34)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              <FacebookBrandIcon className="h-[19px] w-[19px]" />
            </a>
            <a
              href={OFFICIAL_SOCIAL_LINKS.youtube}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="footer-youtube-link"
              aria-label="EZVIZ on YouTube"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF0000]/65 hover:bg-[#FF0000]/12 hover:shadow-[0_0_20px_rgba(255,0,0,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              <YouTubeBrandIcon className="h-[20px] w-[20px]" />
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
