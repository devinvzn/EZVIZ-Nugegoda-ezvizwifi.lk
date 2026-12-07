import { FormEvent, MouseEvent, ReactNode, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
} from 'lucide-react';
import {
  buildContactInquirySummary,
  CONTACT_BUSINESS_HOURS,
  CONTACT_EMAIL,
  CONTACT_FAQ_ITEMS,
  CONTACT_HOTLINE_DISPLAY,
  CONTACT_SERVICE_AREA,
  CONTACT_WHATSAPP_DISPLAY,
  ContactFormErrors,
  ContactFormValues,
  INQUIRY_TYPE_OPTIONS,
  INITIAL_CONTACT_FORM,
  InquiryType,
  validateContactForm,
} from '../utils/contactLogic';
import {
  FacebookBrandIcon,
  InstagramBrandIcon,
  OFFICIAL_SOCIAL_LINKS,
  WhatsAppBrandIcon,
  YouTubeBrandIcon,
} from './SocialBrandIcons';

const CINEMATIC_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface ContactPageProps {
  onOpenWhatsApp: (title: string, message: string) => void;
}

function ContactSpotlightCard({
  icon,
  eyebrow,
  title,
  subtitle,
  highlighted = false,
  actionLabel,
  onAction,
  href,
  testId,
  index,
  prefersReducedMotion,
}: {
  icon: ReactNode;
  eyebrow: string;
  title: string;
  subtitle: string;
  highlighted?: boolean;
  actionLabel: string;
  onAction?: () => void;
  href?: string;
  testId: string;
  index: number;
  prefersReducedMotion: boolean;
}) {
  const [spot, setSpot] = useState({ x: 0, y: 0, active: false });

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const innerContent = (
    <>
      {/* Mouse-tracking cyan/emerald spotlight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: highlighted
            ? `radial-gradient(280px circle at ${spot.x}px ${spot.y}px, rgba(52, 211, 153, 0.16), rgba(34, 211, 238, 0.08) 46%, transparent 72%)`
            : `radial-gradient(280px circle at ${spot.x}px ${spot.y}px, rgba(34, 211, 238, 0.16), rgba(14, 165, 233, 0.05) 46%, transparent 72%)`,
        }}
      />

      {/* Ambient corner aura for highlighted WhatsApp card */}
      {highlighted ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(52, 211, 153, 0.22) 0%, rgba(34, 211, 238, 0.1) 52%, transparent 74%)',
          }}
        />
      ) : null}

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105 ${
              highlighted
                ? 'border-emerald-300/35 bg-emerald-400/12 text-emerald-300 shadow-[0_0_24px_rgba(52,211,153,0.2)]'
                : 'border-cyan-300/25 bg-cyan-400/10 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.14)]'
            }`}
          >
            {icon}
          </div>

          <div className="min-w-0">
            <p
              className={`font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] ${
                highlighted ? 'text-emerald-300/95' : 'text-cyan-300/85'
              }`}
            >
              {eyebrow}
            </p>
            <p className="mt-1 text-base font-medium tracking-[-0.01em] text-white break-words">
              {title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Circular top-right arrow button (↗) */}
        <span
          aria-hidden="true"
          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
            highlighted
              ? 'border-emerald-300/35 bg-emerald-400/12 text-emerald-200 group-hover:border-emerald-200 group-hover:bg-emerald-300 group-hover:text-[#05080F]'
              : 'border-white/15 bg-white/[0.06] text-slate-200 group-hover:border-cyan-300/60 group-hover:bg-cyan-300 group-hover:text-[#05080F]'
          }`}
        >
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </>
  );

  const cardClass = `group relative block w-full overflow-hidden rounded-[22px] border p-5 text-left backdrop-blur-2xl transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
    highlighted
      ? 'border-emerald-300/28 bg-[#08151D]/82 shadow-[0_24px_56px_-18px_rgba(16,185,129,0.22),inset_0_1px_0_rgba(167,243,208,0.14)] hover:border-emerald-300/55'
      : 'border-white/[0.09] bg-[#091120]/80 shadow-[0_20px_48px_-18px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.07)] hover:border-cyan-300/40'
  }`;

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.62,
        delay: prefersReducedMotion ? 0 : index * 0.07,
        ease: CINEMATIC_EASE,
      }}
    >
      {href ? (
        <a
          href={href}
          data-testid={testId}
          aria-label={actionLabel}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => {
            if (!prefersReducedMotion) setSpot((p) => ({ ...p, active: true }));
          }}
          onMouseLeave={() => setSpot((p) => ({ ...p, active: false }))}
          className={cardClass}
        >
          {innerContent}
        </a>
      ) : (
        <button
          type="button"
          data-testid={testId}
          aria-label={actionLabel}
          onClick={onAction}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => {
            if (!prefersReducedMotion) setSpot((p) => ({ ...p, active: true }));
          }}
          onMouseLeave={() => setSpot((p) => ({ ...p, active: false }))}
          className={cardClass}
        >
          {innerContent}
        </button>
      )}
    </motion.div>
  );
}

export function ContactPage({ onOpenWhatsApp }: ContactPageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [form, setForm] = useState<ContactFormValues>(INITIAL_CONTACT_FORM);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submittedData, setSubmittedData] = useState<ContactFormValues | null>(
    null
  );
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    CONTACT_FAQ_ITEMS[0].id
  );

  const handleFieldChange = <K extends keyof ContactFormValues>(
    field: K,
    value: ContactFormValues[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof ContactFormErrors]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as keyof ContactFormErrors];
        return next;
      });
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateContactForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmittedData({ ...form });
  };

  const handleResetForm = () => {
    setSubmittedData(null);
    setForm(INITIAL_CONTACT_FORM);
    setErrors({});
  };

  const scrollToFaq = (faqId?: string) => {
    if (faqId) setOpenFaqId(faqId);
    document
      .getElementById('contact-faq')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const inputBaseClass =
    'w-full rounded-xl border bg-[#050912]/88 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-all duration-200 focus:outline-none focus:ring-2';

  return (
    <div
      data-testid="contact-page"
      className="relative min-h-screen overflow-hidden bg-[#05080F] text-white"
    >
      {/* Subtle dotted-grid dark backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 luxury-dot-grid opacity-50"
      />

      {/* Top breathing radial cyan ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[580px] overflow-hidden"
      >
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : { scale: [1, 1.07, 1], opacity: [0.8, 1, 0.8] }
          }
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto -mt-36 h-[500px] w-[840px] max-w-[140vw] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(34, 211, 238, 0.2) 0%, rgba(14, 165, 233, 0.09) 42%, transparent 74%)',
          }}
        />
      </div>

      {/* 1. EDITORIAL HEADER */}
      <section
        aria-labelledby="contact-hero-heading"
        className="relative z-10 mx-auto max-w-[1160px] px-4 pb-14 pt-32 text-center sm:px-6 sm:pb-16 sm:pt-36 lg:px-8 lg:pt-40"
      >
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: CINEMATIC_EASE }}
          className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-cyan-300/90"
        >
          Contact &amp; Technical Support
        </motion.p>

        <h1
          id="contact-hero-heading"
          className="mt-5 font-serif-editorial text-5xl font-light leading-[1.03] tracking-[-0.025em] sm:text-6xl lg:text-[74px]"
        >
          <span className="inline-block overflow-hidden align-bottom pb-1">
            <motion.span
              className="inline-block text-white"
              initial={
                prefersReducedMotion ? false : { y: '108%', opacity: 0 }
              }
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.08, ease: CINEMATIC_EASE }}
            >
              Get In&nbsp;
            </motion.span>
          </span>
          <span className="inline-block overflow-hidden align-bottom pb-1">
            <motion.span
              className="inline-block text-slate-400/90"
              initial={
                prefersReducedMotion ? false : { y: '108%', opacity: 0 }
              }
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.84, delay: 0.18, ease: CINEMATIC_EASE }}
            >
              Touch.
            </motion.span>
          </span>
        </h1>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28, ease: CINEMATIC_EASE }}
          className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-300/85 sm:text-base"
        >
          Need help choosing the right EZVIZ camera, checking stock, or setting
          up your device? Our team is ready to help.
        </motion.p>
      </section>

      {/* 2. MAIN 2-COLUMN SPLIT LAYOUT */}
      <section
        aria-label="Direct contact channels and inquiry form"
        className="relative z-10 mx-auto max-w-[1160px] px-4 py-6 sm:px-6 sm:py-10 lg:px-8"
      >
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* LEFT COLUMN: 4 Stacked Direct Contact Cards */}
          <div className="space-y-4 lg:col-span-5">
            <h2 className="sr-only">
              Direct Contact Channels for EZVIZ WiFi Nugegoda &amp; Sri Lanka Support
            </h2>
            <ContactSpotlightCard
              testId="contact-card-whatsapp"
              index={0}
              highlighted={true}
              icon={<WhatsAppBrandIcon className="h-5 w-5" />}
              eyebrow="WhatsApp Instant Support"
              title={CONTACT_WHATSAPP_DISPLAY}
              subtitle="Instant model recommendations, stock checks & setup help on WhatsApp."
              actionLabel="Start WhatsApp Instant Support chat"
              prefersReducedMotion={prefersReducedMotion}
              onAction={() =>
                onOpenWhatsApp(
                  'WhatsApp Instant Support',
                  'Hi EZVIZ WiFi.lk Support Team, I need help choosing an EZVIZ camera / checking stock availability.'
                )
              }
            />

            <ContactSpotlightCard
              testId="contact-card-hotline"
              index={1}
              icon={<Phone className="h-5 w-5" aria-hidden="true" />}
              eyebrow="Call / Hotline"
              title={CONTACT_HOTLINE_DISPLAY}
              subtitle={CONTACT_BUSINESS_HOURS}
              actionLabel="Call EZVIZ WiFi.lk Hotline"
              href="tel:+94742854085"
              prefersReducedMotion={prefersReducedMotion}
            />

            <ContactSpotlightCard
              testId="contact-card-email"
              index={2}
              icon={<Mail className="h-5 w-5" aria-hidden="true" />}
              eyebrow="Email Support"
              title={CONTACT_EMAIL}
              subtitle="Order updates, technical documentation & dealer quotations."
              actionLabel={`Email ${CONTACT_EMAIL}`}
              href={`mailto:${CONTACT_EMAIL}`}
              prefersReducedMotion={prefersReducedMotion}
            />

            <ContactSpotlightCard
              testId="contact-card-location"
              index={3}
              icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
              eyebrow="Location / Service Area"
              title={CONTACT_SERVICE_AREA}
              subtitle="Dispatched sealed from Nugegoda with tracked 24–48h nationwide courier."
              actionLabel="View islandwide delivery details"
              prefersReducedMotion={prefersReducedMotion}
              onAction={() => scrollToFaq('islandwide-delivery')}
            />

            {/* Nugegoda Showroom Social Channels: Official Full-Color WhatsApp, Instagram, Facebook & YouTube */}
            <div
              data-testid="contact-social-card"
              className="flex flex-col gap-3 rounded-[20px] border border-[#13b5c4]/25 bg-[#070E1A]/82 px-5 py-4 backdrop-blur-2xl shadow-[0_18px_44px_-18px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(165,243,252,0.08)] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#00d4ff]/90">
                  Nugegoda Showroom Social
                </p>
                <p className="mt-0.5 text-xs text-slate-300">
                  Follow EZVIZ WiFi.lk updates &amp; offers
                </p>
              </div>
              <div
                data-testid="contact-social-icons"
                className="flex shrink-0 items-center gap-2"
              >
                <button
                  type="button"
                  data-testid="contact-whatsapp-btn"
                  onClick={() =>
                    onOpenWhatsApp(
                      'WhatsApp Showroom Desk',
                      'Hi EZVIZ WiFi.lk Nugegoda Showroom, I would like to inquire about EZVIZ cameras.'
                    )
                  }
                  aria-label="Message EZVIZ WiFi.lk on WhatsApp"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#25D366]/65 hover:bg-[#25D366]/12 hover:shadow-[0_0_20px_rgba(37,211,102,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <WhatsAppBrandIcon className="h-5 w-5" />
                </button>
                <a
                  href={OFFICIAL_SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="contact-instagram-link"
                  aria-label="EZVIZ on Instagram"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E1306C]/65 hover:bg-[#E1306C]/12 hover:shadow-[0_0_20px_rgba(225,48,108,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <InstagramBrandIcon className="h-5 w-5" />
                </a>
                <a
                  href={OFFICIAL_SOCIAL_LINKS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="contact-facebook-link"
                  aria-label="Follow EZVIZ WiFi.lk on Facebook"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1877F2]/70 hover:bg-[#1877F2]/14 hover:shadow-[0_0_20px_rgba(24,119,242,0.34)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <FacebookBrandIcon className="h-5 w-5" />
                </a>
                <a
                  href={OFFICIAL_SOCIAL_LINKS.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="contact-youtube-link"
                  aria-label="EZVIZ on YouTube"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF0000]/65 hover:bg-[#FF0000]/12 hover:shadow-[0_0_20px_rgba(255,0,0,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <YouTubeBrandIcon className="h-[21px] w-[21px]" />
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-2 pt-1 text-xs text-slate-400">
              <Clock
                className="h-3.5 w-3.5 shrink-0 text-cyan-300/80"
                aria-hidden="true"
              />
              <span>
                Average WhatsApp &amp; technical desk response: under 15 minutes
                during business hours.
              </span>
            </div>
          </div>

          {/* RIGHT COLUMN: Luxury Dark Glassmorphism Contact Form */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.72, delay: 0.1, ease: CINEMATIC_EASE }}
            className="relative overflow-hidden rounded-[28px] border border-white/[0.1] bg-[#08101E]/85 p-6 backdrop-blur-2xl shadow-[0_32px_80px_-20px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.11)] sm:p-8 lg:col-span-7 lg:p-9"
          >
            {/* Specular cyan hairline top accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(34, 211, 238, 0.14) 0%, transparent 70%)',
              }}
            />

            <div className="relative z-10">
              <AnimatePresence mode="wait">
                {submittedData ? (
                  /* Animated Success State with SVG Checkmark Draw */
                  <motion.div
                    key="contact-success"
                    data-testid="contact-form-success"
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, scale: 0.96, y: 12 }
                    }
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.42, ease: CINEMATIC_EASE }}
                    className="flex min-h-[460px] flex-col items-center justify-center py-6 text-center"
                  >
                    <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-cyan-300/45 bg-cyan-400/12 shadow-[0_0_44px_rgba(34,211,238,0.3)]">
                      <svg
                        viewBox="0 0 40 40"
                        fill="none"
                        className="h-10 w-10"
                        aria-hidden="true"
                      >
                        <motion.path
                          d="M10 21.5L17 28L30.5 13"
                          stroke="#67E8F9"
                          strokeWidth="2.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={
                            prefersReducedMotion
                              ? { pathLength: 1 }
                              : { pathLength: 0 }
                          }
                          animate={{ pathLength: 1 }}
                          transition={{
                            duration: 0.55,
                            delay: 0.12,
                            ease: CINEMATIC_EASE,
                          }}
                        />
                      </svg>
                    </div>

                    <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-300">
                      Inquiry Sent
                    </p>
                    <h2 className="mt-2 font-serif-editorial text-3xl font-light tracking-[-0.02em] text-white sm:text-4xl">
                      Message Received.
                    </h2>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300/85">
                      Thank you,{' '}
                      <span className="font-medium text-white">
                        {submittedData.fullName}
                      </span>
                      . Our specialist team has logged your{' '}
                      <span className="text-cyan-200">
                        {submittedData.inquiryType}
                      </span>{' '}
                      request and will reply to{' '}
                      <span className="text-white">{submittedData.email}</span>{' '}
                      or your WhatsApp shortly.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        data-testid="contact-send-another-btn"
                        onClick={handleResetForm}
                        className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:border-cyan-300/45 hover:bg-white/[0.12]"
                      >
                        Send Another Message
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenWhatsApp(
                            'Continue Inquiry on WhatsApp',
                            buildContactInquirySummary(submittedData)
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-full border border-cyan-300/45 bg-cyan-400/14 px-5 py-2.5 text-xs font-medium text-cyan-100 shadow-[0_0_24px_rgba(34,211,238,0.2)] transition-colors hover:border-cyan-200/75 hover:bg-cyan-400/24 hover:text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy to WhatsApp</span>
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form"
                    onSubmit={handleSubmit}
                    noValidate
                    data-testid="contact-inquiry-form"
                    initial={prefersReducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-5"
                  >
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300/90">
                        Direct Inquiry
                      </p>
                      <h2 className="mt-1.5 font-serif-editorial text-3xl font-light tracking-[-0.02em] text-white sm:text-[34px]">
                        Send Us a Message.
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {/* Full Name */}
                      <div>
                        <label
                          htmlFor="contact-fullname"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          Full Name
                        </label>
                        <input
                          id="contact-fullname"
                          name="fullName"
                          type="text"
                          value={form.fullName}
                          onChange={(e) =>
                            handleFieldChange('fullName', e.target.value)
                          }
                          placeholder="e.g. Kasun Perera"
                          autoComplete="name"
                          aria-invalid={Boolean(errors.fullName)}
                          className={`${inputBaseClass} ${
                            errors.fullName
                              ? 'border-rose-400/60 focus:border-rose-300 focus:ring-rose-400/20'
                              : 'border-white/[0.11] focus:border-cyan-300/75 focus:ring-cyan-400/20'
                          }`}
                        />
                        {errors.fullName ? (
                          <p
                            role="alert"
                            className="mt-1.5 text-xs text-rose-300"
                          >
                            {errors.fullName}
                          </p>
                        ) : null}
                      </div>

                      {/* Phone / WhatsApp Number */}
                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          Phone / WhatsApp Number
                        </label>
                        <input
                          id="contact-phone"
                          name="phone"
                          type="tel"
                          value={form.phone}
                          onChange={(e) =>
                            handleFieldChange('phone', e.target.value)
                          }
                          placeholder="+94 7X XXX XXXX"
                          autoComplete="tel"
                          aria-invalid={Boolean(errors.phone)}
                          className={`${inputBaseClass} ${
                            errors.phone
                              ? 'border-rose-400/60 focus:border-rose-300 focus:ring-rose-400/20'
                              : 'border-white/[0.11] focus:border-cyan-300/75 focus:ring-cyan-400/20'
                          }`}
                        />
                        {errors.phone ? (
                          <p
                            role="alert"
                            className="mt-1.5 text-xs text-rose-300"
                          >
                            {errors.phone}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {/* Email Address */}
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          value={form.email}
                          onChange={(e) =>
                            handleFieldChange('email', e.target.value)
                          }
                          placeholder="you@example.lk"
                          autoComplete="email"
                          aria-invalid={Boolean(errors.email)}
                          className={`${inputBaseClass} ${
                            errors.email
                              ? 'border-rose-400/60 focus:border-rose-300 focus:ring-rose-400/20'
                              : 'border-white/[0.11] focus:border-cyan-300/75 focus:ring-cyan-400/20'
                          }`}
                        />
                        {errors.email ? (
                          <p
                            role="alert"
                            className="mt-1.5 text-xs text-rose-300"
                          >
                            {errors.email}
                          </p>
                        ) : null}
                      </div>

                      {/* Inquiry Type Dropdown */}
                      <div>
                        <label
                          htmlFor="contact-inquiry-type"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          Inquiry Type
                        </label>
                        <div className="relative">
                          <select
                            id="contact-inquiry-type"
                            name="inquiryType"
                            value={form.inquiryType}
                            onChange={(e) =>
                              handleFieldChange(
                                'inquiryType',
                                e.target.value as InquiryType
                              )
                            }
                            className={`${inputBaseClass} appearance-none pr-10 border-white/[0.11] focus:border-cyan-300/75 focus:ring-cyan-400/20`}
                          >
                            {INQUIRY_TYPE_OPTIONS.map((option) => (
                              <option
                                key={option}
                                value={option}
                                className="bg-[#08101E] text-white"
                              >
                                {option}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Message Textarea */}
                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={4}
                        value={form.message}
                        onChange={(e) =>
                          handleFieldChange('message', e.target.value)
                        }
                        placeholder="Tell us about your camera model, installation area, or order question..."
                        aria-invalid={Boolean(errors.message)}
                        className={`${inputBaseClass} resize-none ${
                          errors.message
                            ? 'border-rose-400/60 focus:border-rose-300 focus:ring-rose-400/20'
                            : 'border-white/[0.11] focus:border-cyan-300/75 focus:ring-cyan-400/20'
                        }`}
                      />
                      {errors.message ? (
                        <p
                          role="alert"
                          className="mt-1.5 text-xs text-rose-300"
                        >
                          {errors.message}
                        </p>
                      ) : null}
                    </div>

                    {/* Full-width Glowing Cyan Submit CTA */}
                    <motion.button
                      type="submit"
                      data-testid="contact-submit-btn"
                      whileHover={
                        prefersReducedMotion ? undefined : { scale: 1.012 }
                      }
                      whileTap={
                        prefersReducedMotion ? undefined : { scale: 0.975 }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 26,
                      }}
                      className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-cyan-300/55 bg-gradient-to-r from-cyan-400/24 via-sky-400/24 to-cyan-300/24 px-6 py-3.5 text-sm font-medium tracking-[0.02em] text-white shadow-[0_0_32px_rgba(34,211,238,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-200 hover:border-cyan-200/80 hover:from-cyan-400/34 hover:via-sky-400/34 hover:to-cyan-300/34 hover:shadow-[0_0_44px_rgba(34,211,238,0.42)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                    >
                      <span>Send Message</span>
                      <ArrowRight
                        className="h-4 w-4 text-cyan-200 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. INTERACTIVE FAQ ACCORDION SECTION */}
      <section
        id="contact-faq"
        aria-labelledby="contact-faq-heading"
        className="relative z-10 mx-auto max-w-[900px] px-4 pb-24 pt-20 sm:px-6 sm:pb-28 sm:pt-24 lg:px-8"
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: CINEMATIC_EASE }}
          className="text-center"
        >
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-300/90">
            Support Knowledge Base
          </p>
          <h2
            id="contact-faq-heading"
            className="mt-3 font-serif-editorial text-4xl font-light leading-[1.06] tracking-[-0.02em] sm:text-5xl lg:text-[54px]"
          >
            <span className="text-white">Common </span>
            <span className="text-slate-400/90">Questions.</span>
          </h2>
          <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-slate-400">
            Quick answers on genuine EZVIZ warranties, islandwide delivery,
            storage options, and effortless mobile app setup.
          </p>
        </motion.div>

        <div className="mt-11 space-y-3.5">
          {CONTACT_FAQ_ITEMS.map((item, idx) => {
            const isExpanded = openFaqId === item.id;
            return (
              <motion.div
                key={item.id}
                data-testid={`contact-faq-${item.id}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: prefersReducedMotion ? 0 : idx * 0.05,
                  ease: CINEMATIC_EASE,
                }}
                className={`overflow-hidden rounded-2xl border backdrop-blur-xl transition-all duration-300 ${
                  isExpanded
                    ? 'border-cyan-300/45 bg-[#0A1426]/90 shadow-[0_0_34px_rgba(34,211,238,0.16),inset_0_1px_0_rgba(165,243,252,0.16)]'
                    : 'border-white/[0.09] bg-[#08101E]/75 hover:border-white/[0.18]'
                }`}
              >
                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`faq-panel-${item.id}`}
                    data-testid={`contact-faq-trigger-${item.id}`}
                    onClick={() =>
                      setOpenFaqId((prev) => (prev === item.id ? null : item.id))
                    }
                    className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan-300"
                  >
                    <span
                      className={`text-sm font-medium leading-snug transition-colors sm:text-[15.5px] ${
                        isExpanded ? 'text-white' : 'text-slate-200'
                      }`}
                    >
                      {item.question}
                    </span>
                    <motion.span
                      animate={{ rotate: isExpanded ? 45 : 0 }}
                      transition={{ duration: 0.24, ease: CINEMATIC_EASE }}
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isExpanded
                          ? 'border-cyan-300/45 bg-cyan-400/15 text-cyan-200'
                          : 'border-white/12 bg-white/[0.05] text-slate-300'
                      }`}
                      aria-hidden="true"
                    >
                      <Plus className="h-4 w-4" />
                    </motion.span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isExpanded ? (
                    <motion.div
                      id={`faq-panel-${item.id}`}
                      key="content"
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      animate={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { height: 'auto', opacity: 1 }
                      }
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      transition={{ duration: 0.3, ease: CINEMATIC_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-white/[0.07] px-5 pb-5 pt-4 text-sm leading-relaxed text-slate-300/85 sm:px-6">
                        {item.answer}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
