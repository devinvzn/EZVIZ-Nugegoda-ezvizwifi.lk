import { FormEvent, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  MapPin,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import {
  BOOKING_SERVICE_TYPES,
  buildCctvBookingWhatsAppUrl,
  CctvBookingFormErrors,
  CctvBookingFormValues,
  CctvServiceType,
  INITIAL_CCTV_BOOKING_FORM,
  validateCctvBookingForm,
} from '../utils/bookingLogic';
import { WhatsAppBrandIcon } from './SocialBrandIcons';

const CINEMATIC_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const SERVICE_TYPE_DESCRIPTIONS: Record<CctvServiceType, string> = {
  'New CCTV Installation / Quotation':
    'On-site camera placement survey & tailored quotation',
  'Breakdown / Camera Repair':
    'Offline camera, power, NVR, or Wi-Fi fault diagnostics',
  'System Upgrade / Relocation':
    'Add dual-lens/4K units or relocate existing cameras',
};

export interface CctvBookingFormProps {
  /** Optional override for navigation/testing when opening the generated WhatsApp Click-to-Chat URL */
  onOpenWhatsAppUrl?: (url: string, values: CctvBookingFormValues) => void;
  className?: string;
}

function triggerExternalWhatsAppLink(url: string): void {
  if (typeof document === 'undefined') return;
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export function CctvBookingForm({
  onOpenWhatsAppUrl,
  className = '',
}: CctvBookingFormProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [form, setForm] = useState<CctvBookingFormValues>(
    INITIAL_CCTV_BOOKING_FORM
  );
  const [errors, setErrors] = useState<CctvBookingFormErrors>({});
  const [submittedResult, setSubmittedResult] = useState<{
    values: CctvBookingFormValues;
    whatsappUrl: string;
  } | null>(null);

  const handleFieldChange = <K extends keyof CctvBookingFormValues>(
    field: K,
    value: CctvBookingFormValues[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validateCctvBookingForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    const snapshot: CctvBookingFormValues = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      serviceType: form.serviceType,
      address: form.address.trim(),
      mapsLink: form.mapsLink.trim(),
    };
    const whatsappUrl = buildCctvBookingWhatsAppUrl(snapshot);
    setSubmittedResult({ values: snapshot, whatsappUrl });

    if (onOpenWhatsAppUrl) {
      onOpenWhatsAppUrl(whatsappUrl, snapshot);
    } else {
      triggerExternalWhatsAppLink(whatsappUrl);
    }
  };

  const handleReset = () => {
    setSubmittedResult(null);
    setForm(INITIAL_CCTV_BOOKING_FORM);
    setErrors({});
  };

  const inputBaseClass =
    'w-full rounded-xl border bg-[#050912]/90 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-all duration-200 focus:outline-none focus:ring-2';

  return (
    <motion.div
      data-testid="cctv-booking-form-card"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
      className={`relative overflow-hidden rounded-[28px] border border-white/[0.1] bg-[#08101E]/88 p-6 backdrop-blur-2xl shadow-[0_32px_80px_-20px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.1)] sm:p-8 lg:p-10 ${className}`}
    >
      {/* Subtle specular cyan hairline edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(34, 211, 238, 0.12) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10">
        {/* Header Row */}
        <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-300/90">
              On-Site Technical Dispatch · Nugegoda &amp; Colombo
            </p>
            <h2
              id="site-visit-booking-heading"
              className="mt-2 font-serif-editorial text-3xl font-light leading-[1.08] tracking-[-0.02em] text-white sm:text-4xl [text-wrap:balance]"
            >
              Book a CCTV Site Visit{' '}
              <span className="text-slate-400/90">or Breakdown Repair.</span>
            </h2>
          </div>

          <p className="max-w-xs text-xs leading-relaxed text-slate-400 sm:text-right">
            Submit your site details below to launch a pre-filled WhatsApp
            booking directly with our technician desk.
          </p>
        </div>

        {submittedResult ? (
          <div
            data-testid="cctv-booking-confirmation"
            className="mt-8 rounded-2xl border border-emerald-400/25 bg-[#07151D]/80 p-6 sm:p-8"
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 text-emerald-300">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-300/40 bg-emerald-400/12">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em]">
                    Booking Ready on WhatsApp
                  </span>
                </div>
                <h3 className="font-serif-editorial text-2xl font-light text-white sm:text-3xl">
                  Your site visit details are prepared,{' '}
                  {submittedResult.values.name}.
                </h3>
                <p className="text-sm leading-relaxed text-slate-300/85">
                  Service:{' '}
                  <span className="font-medium text-cyan-200">
                    {submittedResult.values.serviceType}
                  </span>{' '}
                  · Address:{' '}
                  <span className="text-white">
                    {submittedResult.values.address}
                  </span>
                </p>
                {submittedResult.values.mapsLink ? (
                  <p className="text-xs text-slate-400 break-all">
                    Location Pin: {submittedResult.values.mapsLink}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={submittedResult.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="cctv-booking-whatsapp-link"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full border border-emerald-300/55 bg-emerald-400/18 px-6 py-3 text-sm font-medium text-white shadow-[0_0_28px_rgba(52,211,153,0.25)] transition-all duration-200 hover:border-emerald-200/80 hover:bg-emerald-400/28 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 whitespace-nowrap"
                >
                  <WhatsAppBrandIcon className="h-4 w-4" />
                  <span>Open WhatsApp Booking</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  data-testid="cctv-booking-reset-btn"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-300/45 hover:bg-white/[0.1] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit / New Booking</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            data-testid="cctv-booking-form"
            className="mt-7 space-y-6"
          >
            {/* Row 1: Name & Phone Number */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="booking-name"
                  className="mb-1.5 block text-xs font-medium tracking-[0.01em] text-slate-300"
                >
                  Name <span className="text-cyan-300">*</span>
                </label>
                <input
                  id="booking-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  placeholder="e.g. Kasun Perera"
                  aria-invalid={Boolean(errors.name)}
                  className={`${inputBaseClass} ${
                    errors.name
                      ? 'border-rose-400/60 focus:border-rose-300 focus:ring-rose-400/20'
                      : 'border-white/[0.11] focus:border-cyan-300/75 focus:ring-cyan-400/20'
                  }`}
                />
                {errors.name ? (
                  <p role="alert" className="mt-1.5 text-xs text-rose-300">
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="booking-phone"
                  className="mb-1.5 block text-xs font-medium tracking-[0.01em] text-slate-300"
                >
                  Phone Number <span className="text-cyan-300">*</span>
                </label>
                <input
                  id="booking-phone"
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  placeholder="e.g. 074 285 4085"
                  aria-invalid={Boolean(errors.phone)}
                  className={`${inputBaseClass} ${
                    errors.phone
                      ? 'border-rose-400/60 focus:border-rose-300 focus:ring-rose-400/20'
                      : 'border-white/[0.11] focus:border-cyan-300/75 focus:ring-cyan-400/20'
                  }`}
                />
                {errors.phone ? (
                  <p role="alert" className="mt-1.5 text-xs text-rose-300">
                    {errors.phone}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Row 2: Service Type Radio Group */}
            <fieldset className="border-0 p-0 m-0">
              <legend className="mb-2.5 block text-xs font-medium tracking-[0.01em] text-slate-300">
                Service Type <span className="text-cyan-300">*</span>
              </legend>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {BOOKING_SERVICE_TYPES.map((option) => {
                  const isSelected = form.serviceType === option;
                  const radioId = `booking-service-${option
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')}`;

                  return (
                    <label
                      key={option}
                      htmlFor={radioId}
                      className={`group relative flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all duration-200 ${
                        isSelected
                          ? 'border-cyan-300/60 bg-cyan-400/[0.09] shadow-[0_0_28px_rgba(34,211,238,0.14),inset_0_1px_0_rgba(165,243,252,0.18)]'
                          : 'border-white/[0.09] bg-[#050912]/78 hover:border-white/[0.2] hover:bg-[#091224]/85'
                      }`}
                    >
                      <input
                        id={radioId}
                        type="radio"
                        name="serviceType"
                        value={option}
                        checked={isSelected}
                        onChange={() =>
                          handleFieldChange('serviceType', option)
                        }
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isSelected
                            ? 'border-cyan-300 bg-cyan-300/20'
                            : 'border-slate-500/80 bg-transparent group-hover:border-slate-300'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full transition-transform duration-150 ${
                            isSelected
                              ? 'scale-100 bg-cyan-300'
                              : 'scale-0 bg-transparent'
                          }`}
                        />
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block text-[13.5px] font-medium leading-snug ${
                            isSelected ? 'text-white' : 'text-slate-200'
                          }`}
                        >
                          {option}
                        </span>
                        <span className="mt-1 block text-[11.5px] leading-relaxed text-slate-400">
                          {SERVICE_TYPE_DESCRIPTIONS[option]}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {errors.serviceType ? (
                <p role="alert" className="mt-1.5 text-xs text-rose-300">
                  {errors.serviceType}
                </p>
              ) : null}
            </fieldset>

            {/* Row 3: Site Visit Address & Optional Google Maps Link */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <label
                  htmlFor="booking-address"
                  className="mb-1.5 block text-xs font-medium tracking-[0.01em] text-slate-300"
                >
                  Site Visit Address <span className="text-cyan-300">*</span>
                </label>
                <textarea
                  id="booking-address"
                  name="address"
                  required
                  rows={3}
                  value={form.address}
                  onChange={(e) => handleFieldChange('address', e.target.value)}
                  placeholder="House/Building No, Road, Town / Area (e.g. 75A Mirihana Rd, Nugegoda)"
                  aria-invalid={Boolean(errors.address)}
                  className={`${inputBaseClass} resize-none ${
                    errors.address
                      ? 'border-rose-400/60 focus:border-rose-300 focus:ring-rose-400/20'
                      : 'border-white/[0.11] focus:border-cyan-300/75 focus:ring-cyan-400/20'
                  }`}
                />
                {errors.address ? (
                  <p role="alert" className="mt-1.5 text-xs text-rose-300">
                    {errors.address}
                  </p>
                ) : null}
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between">
                <div>
                  <label
                    htmlFor="booking-maps-link"
                    className="mb-1.5 flex items-center justify-between text-xs font-medium tracking-[0.01em] text-slate-300"
                  >
                    <span>Google Maps Location Link</span>
                    <span className="font-normal text-slate-500">Optional</span>
                  </label>
                  <div className="relative">
                    <MapPin
                      className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-500"
                      aria-hidden="true"
                    />
                    <input
                      id="booking-maps-link"
                      name="mapsLink"
                      type="url"
                      value={form.mapsLink}
                      onChange={(e) =>
                        handleFieldChange('mapsLink', e.target.value)
                      }
                      placeholder="https://maps.app.goo.gl/..."
                      aria-invalid={Boolean(errors.mapsLink)}
                      className={`${inputBaseClass} pl-10 ${
                        errors.mapsLink
                          ? 'border-rose-400/60 focus:border-rose-300 focus:ring-rose-400/20'
                          : 'border-white/[0.11] focus:border-cyan-300/75 focus:ring-cyan-400/20'
                      }`}
                    />
                  </div>
                  {errors.mapsLink ? (
                    <p role="alert" className="mt-1.5 text-xs text-rose-300">
                      {errors.mapsLink}
                    </p>
                  ) : (
                    <p className="mt-2 text-[11.5px] leading-relaxed text-slate-400">
                      Drop your Google Maps share link so our technician arrives
                      at the exact gate without delays.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Footer Action Row */}
            <div className="flex flex-col gap-4 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5 text-xs text-slate-400">
                <Wrench
                  className="h-3.5 w-3.5 shrink-0 text-cyan-300/85"
                  aria-hidden="true"
                />
                <span>
                  Direct technician dispatch · Open daily until 8:00 PM · 074
                  285 4085
                </span>
              </div>

              <motion.button
                type="submit"
                data-testid="cctv-booking-submit-btn"
                whileHover={prefersReducedMotion ? undefined : { scale: 1.015 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-emerald-300/55 bg-gradient-to-r from-emerald-500/25 via-cyan-500/22 to-emerald-400/25 px-7 py-3.5 text-sm font-medium tracking-[0.01em] text-white shadow-[0_0_32px_rgba(52,211,153,0.22),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-200 hover:border-emerald-200/80 hover:from-emerald-500/35 hover:via-cyan-500/32 hover:to-emerald-400/35 hover:shadow-[0_0_40px_rgba(52,211,153,0.34)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 sm:w-auto whitespace-nowrap shrink-0"
              >
                <WhatsAppBrandIcon className="h-4.5 w-4.5" />
                <span>Book Site Visit via WhatsApp</span>
                <ArrowUpRight
                  className="h-4 w-4 text-emerald-200 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </motion.button>
            </div>
          </form>
        )}
      </div>
    </motion.div>
  );
}

export default CctvBookingForm;
