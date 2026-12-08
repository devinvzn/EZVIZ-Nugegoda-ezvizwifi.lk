import { ArrowLeft, Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import {
  LEGAL_POLICIES,
  LEGAL_POLICY_LINKS,
  LegalPolicyPageId,
  OFFICIAL_BUSINESS_INFO,
} from '../data/legalPolicies';
import { PaymentBadgesStrip } from './PaymentBadgesStrip';

interface LegalPolicyPageProps {
  policyId: LegalPolicyPageId;
  onNavigatePolicy: (policy: LegalPolicyPageId) => void;
  onNavigateHome: () => void;
  onOpenWhatsApp: (title: string, message: string) => void;
}

export function LegalPolicyPage({
  policyId,
  onNavigatePolicy,
  onNavigateHome,
  onOpenWhatsApp,
}: LegalPolicyPageProps) {
  const policy = LEGAL_POLICIES[policyId];

  return (
    <div
      data-testid={`legal-policy-page-${policyId}`}
      className="relative min-h-screen overflow-hidden bg-[#05080F] text-white"
    >
      {/* Subtle dotted-grid dark backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 luxury-dot-grid opacity-45"
      />

      {/* Top ambient cyan radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden"
      >
        <div
          className="mx-auto -mt-36 h-[460px] w-[820px] max-w-[140vw] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(34, 211, 238, 0.16) 0%, rgba(14, 165, 233, 0.07) 44%, transparent 74%)',
          }}
        />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto max-w-[960px] px-4 pb-24 pt-28 sm:px-6 sm:pb-28 sm:pt-36 lg:px-8">
        {/* Back link */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 transition-colors hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
            {OFFICIAL_BUSINESS_INFO.businessName} · {OFFICIAL_BUSINESS_INFO.websiteDisplay}
          </p>
        </div>

        {/* Editorial Policy Header */}
        <header className="max-w-3xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-300/90">
            {policy.eyebrow}
          </p>
          <h1
            data-testid="policy-page-heading"
            className="mt-3 font-serif-editorial text-4xl font-light leading-[1.08] tracking-[-0.02em] text-white sm:text-5xl lg:text-[56px]"
          >
            {policy.title}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300/90 sm:text-base">
            {policy.subtitle}
          </p>
          <p className="mt-4 text-xs text-slate-400">
            Effective {policy.effectiveDate} · Last updated {policy.lastUpdated} · Governed by the laws of Sri Lanka
          </p>
        </header>

        {/* Policy Navigation Switcher */}
        <nav
          aria-label="Legal policies navigation"
          className="mt-8 flex flex-wrap items-center gap-2 border-b border-white/[0.09] pb-6"
        >
          {LEGAL_POLICY_LINKS.map((link) => {
            const isActive = link.id === policyId;
            return (
              <a
                key={link.id}
                href={link.path}
                data-testid={`policy-tab-${link.id}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePolicy(link.id);
                }}
                className={`inline-flex items-center rounded-xl border px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  isActive
                    ? 'border-cyan-300/45 bg-cyan-400/12 text-white'
                    : 'border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-white/20 hover:text-white'
                }`}
              >
                {link.footerLabel}
              </a>
            );
          })}
        </nav>

        {/* Key Policy Highlights Grid */}
        <section
          aria-label="Policy key highlights"
          className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {policy.highlights.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/[0.08] bg-[#08101E]/80 px-4 py-4 backdrop-blur-xl"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                {item.label}
              </p>
              <p className="mt-1.5 text-sm font-medium leading-snug text-white">
                {item.value}
              </p>
            </div>
          ))}
        </section>

        {/* Main Policy Document Card */}
        <article
          data-testid="policy-document-body"
          className="mt-8 rounded-[24px] border border-white/[0.09] bg-[#08101E]/85 p-6 backdrop-blur-2xl shadow-[0_28px_72px_-24px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.08)] sm:p-9 lg:p-11"
        >
          <div className="space-y-9">
            {policy.sections.map((section, idx) => (
              <section
                key={section.id}
                id={section.id}
                className={
                  idx > 0 ? 'border-t border-white/[0.07] pt-8' : undefined
                }
              >
                <h2 className="text-lg font-medium tracking-[-0.01em] text-white sm:text-xl">
                  {section.heading}
                </h2>

                <div className="mt-3.5 space-y-3.5 text-[15px] leading-[1.75] text-slate-300/90">
                  {section.paragraphs.map((paragraph, pIdx) => (
                    <p key={pIdx}>{paragraph}</p>
                  ))}
                </div>

                {section.bullets && section.bullets.length > 0 ? (
                  <ul className="mt-4 space-y-2.5 text-[15px] leading-[1.7] text-slate-300/90">
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300/80"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>
        </article>

        {/* Official Merchant Verification & Contact Details Card */}
        <section
          aria-labelledby="merchant-details-heading"
          data-testid="policy-merchant-details"
          className="mt-8 rounded-[24px] border border-cyan-300/20 bg-[#07111F]/85 p-6 backdrop-blur-2xl sm:p-8"
        >
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-cyan-300">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.18em]">
                  Official Merchant Details
                </span>
              </div>
              <h2
                id="merchant-details-heading"
                className="mt-2 font-serif-editorial text-2xl font-light text-white sm:text-3xl"
              >
                {OFFICIAL_BUSINESS_INFO.businessName}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Official Storefront: {OFFICIAL_BUSINESS_INFO.websiteDisplay}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onOpenWhatsApp(
                  `Policy Inquiry — ${policy.shortLabel}`,
                  `Hi ${OFFICIAL_BUSINESS_INFO.businessName} (${OFFICIAL_BUSINESS_INFO.websiteDisplay}), I have a question regarding your ${policy.title}.`
                )
              }
              className="inline-flex shrink-0 items-center justify-center rounded-full border border-cyan-300/45 bg-cyan-400/12 px-5 py-2.5 text-xs font-medium text-cyan-100 transition-colors hover:border-cyan-200/75 hover:bg-cyan-400/22 hover:text-white"
            >
              WhatsApp Support ({OFFICIAL_BUSINESS_INFO.phoneLocal})
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-6 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300/85"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                  Registered Address
                </p>
                <p className="mt-1 text-slate-200">
                  {OFFICIAL_BUSINESS_INFO.addressFull}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone
                className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300/85"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                  Phone / WhatsApp
                </p>
                <p className="mt-1">
                  <a
                    href={OFFICIAL_BUSINESS_INFO.phoneTelHref}
                    className="font-mono tabular-nums text-slate-200 transition-colors hover:text-cyan-300"
                  >
                    {OFFICIAL_BUSINESS_INFO.phoneInternational} ({OFFICIAL_BUSINESS_INFO.phoneLocal})
                  </a>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail
                className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300/85"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                  Official Email
                </p>
                <p className="mt-1">
                  <a
                    href={OFFICIAL_BUSINESS_INFO.emailHref}
                    className="text-slate-200 transition-colors hover:text-cyan-300"
                  >
                    {OFFICIAL_BUSINESS_INFO.email}
                  </a>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300/85"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                  Store Hours
                </p>
                <p className="mt-1 text-slate-200">
                  {OFFICIAL_BUSINESS_INFO.storeHoursDetailed}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center">
            <span className="text-xs text-slate-400">
              Accepted Payments (No COD):
            </span>
            <PaymentBadgesStrip
              variant="cart"
              testId="policy-payment-badges"
              ariaLabel="Accepted payment methods at EZVIZWIFI Nugegoda"
              className="justify-start sm:justify-end"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
