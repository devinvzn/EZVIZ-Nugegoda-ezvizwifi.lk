export const BOOKING_WHATSAPP_NUMBER = '94742854085';

export const BOOKING_SERVICE_TYPES = [
  'New CCTV Installation / Quotation',
  'Breakdown / Camera Repair',
  'System Upgrade / Relocation',
] as const;

export type CctvServiceType = (typeof BOOKING_SERVICE_TYPES)[number];

export interface CctvBookingFormValues {
  name: string;
  phone: string;
  serviceType: CctvServiceType;
  address: string;
  mapsLink: string;
}

export interface CctvBookingFormErrors {
  name?: string;
  phone?: string;
  serviceType?: string;
  address?: string;
  mapsLink?: string;
}

export const INITIAL_CCTV_BOOKING_FORM: CctvBookingFormValues = {
  name: '',
  phone: '',
  serviceType: 'New CCTV Installation / Quotation',
  address: '',
  mapsLink: '',
};

export function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateCctvBookingForm(
  values: CctvBookingFormValues
): CctvBookingFormErrors {
  const errors: CctvBookingFormErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }

  const cleanedPhone = values.phone.replace(/[\s\-()]/g, '');
  if (!/^(?:0\d{9}|\+?94\d{9}|\+?\d{9,15})$/.test(cleanedPhone)) {
    errors.phone = 'Enter a valid Sri Lankan or international phone number (e.g. 074 285 4085).';
  }

  if (!BOOKING_SERVICE_TYPES.includes(values.serviceType)) {
    errors.serviceType = 'Please select a service type.';
  }

  if (values.address.trim().length < 6) {
    errors.address = 'Please enter the site visit address (street, area, or city).';
  }

  if (values.mapsLink.trim() && !isSafeHttpUrl(values.mapsLink)) {
    errors.mapsLink = 'Enter a valid Google Maps link starting with https:// or http://.';
  }

  return errors;
}

export function buildCctvBookingWhatsAppMessage(
  values: CctvBookingFormValues
): string {
  const lines = [
    '*CCTV Site Visit / Service Booking — EZVIZ WiFi Nugegoda*',
    '',
    `Name: ${values.name.trim()}`,
    `Phone: ${values.phone.trim()}`,
    `Service Type: ${values.serviceType}`,
    `Site Visit Address: ${values.address.trim()}`,
  ];

  const mapsLink = values.mapsLink.trim();
  if (mapsLink && isSafeHttpUrl(mapsLink)) {
    lines.push(`Google Maps Location: ${mapsLink}`);
  }

  lines.push('');
  lines.push('Please confirm an available technician visit slot.');

  return lines.join('\n');
}

export function buildCctvBookingWhatsAppUrl(
  values: CctvBookingFormValues,
  whatsappNumber: string = BOOKING_WHATSAPP_NUMBER
): string {
  const message = buildCctvBookingWhatsAppMessage(values);
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
