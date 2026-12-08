export const CONTACT_BUSINESS_NAME = 'EZVIZWIFI Nugegoda';
export const CONTACT_ADDRESS_SHORT = '75A Mirihana Rd, Nugegoda 10250';
export const CONTACT_ADDRESS_FULL = '75A Mirihana Rd, Nugegoda 10250, Sri Lanka';
export const CONTACT_WHATSAPP_DISPLAY = '074 285 4085 (+94 74 285 4085)';
export const CONTACT_HOTLINE_DISPLAY = '074 285 4085';
export const CONTACT_BUSINESS_HOURS = 'Open daily until 8:00 PM';
export const CONTACT_EMAIL = 'info@ezvizwifi.lk';
export const CONTACT_SERVICE_AREA = '75A Mirihana Rd, Nugegoda 10250';

export const INQUIRY_TYPE_OPTIONS = [
  'Product Recommendation',
  'Order Status',
  'Technical / App Setup Support',
  'Warranty Claim',
  'Bulk / Dealer Inquiry',
] as const;

export type InquiryType = (typeof INQUIRY_TYPE_OPTIONS)[number];

export interface ContactFormValues {
  fullName: string;
  phone: string;
  email: string;
  inquiryType: InquiryType;
  message: string;
}

export interface ContactFormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  message?: string;
}

export interface ContactFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const CONTACT_FAQ_ITEMS: readonly ContactFaqItem[] = [
  {
    id: 'payment-delivery-methods',
    question: 'What payment and delivery methods do you accept?',
    answer:
      'We accept secure online Credit / Debit Cards (Visa & Mastercard) and LankaQR via PayHere, as well as Direct Bank Transfer across Sri Lanka (Cash on Delivery / COD is not available). Prefer collecting in person? Visit EZVIZWIFI Nugegoda at 75A Mirihana Rd, Nugegoda 10250 (open daily until 8:00 PM) for showroom pickup.',
  },
  {
    id: 'genuine-warranty',
    question: 'Are all EZVIZ cameras 100% genuine with warranty?',
    answer:
      'Yes. Every camera supplied by EZVIZ WiFi.lk arrives factory-sealed with a verifiable EZVIZ serial number and includes official local replacement warranty coverage—zero grey-market or refurbished units.',
  },
  {
    id: 'islandwide-delivery',
    question: 'How long does islandwide delivery take?',
    answer:
      'Orders within Colombo and suburbs are dispatched for same-day or next-day delivery. All other districts across Sri Lanka are delivered securely via tracked courier within 24–48 working hours.',
  },
  {
    id: 'nvr-or-microsd',
    question: 'Do I need an NVR or can I use a MicroSD card?',
    answer:
      'No NVR is required for standalone cameras. Every EZVIZ Wi-Fi, 4G, and Dual-Lens camera includes a built-in MicroSD slot supporting up to 512GB for continuous or motion-triggered recording, alongside optional EZVIZ CloudPlay or NVR integration.',
  },
  {
    id: 'app-setup-guidance',
    question: 'Do you provide guidance for EZVIZ mobile app setup?',
    answer:
      'Absolutely. Our technical team walks you step-by-step through pairing your camera via QR code, configuring Wi-Fi or 4G SIM settings, tuning AI human/vehicle alerts, and sharing secure multi-phone access.',
  },
  {
    id: 'weatherproof-night',
    question:
      'Can outdoor EZVIZ models handle Sri Lankan rain and low-light nights?',
    answer:
      'Yes. Our outdoor pan-and-tilt and dual-lens models are weatherproof-sealed against heavy tropical monsoon rain and feature Smart Color Night Vision with built-in spotlights for crisp full-color detail after dark.',
  },
] as const;

export const INITIAL_CONTACT_FORM: ContactFormValues = {
  fullName: '',
  phone: '',
  email: '',
  inquiryType: 'Product Recommendation',
  message: '',
};

export function validateContactForm(
  values: ContactFormValues
): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const cleanedPhone = values.phone.replace(/[\s\-()]/g, '');
  if (!/^(?:0\d{9}|\+?94\d{9}|\+?\d{9,15})$/.test(cleanedPhone)) {
    errors.phone = 'Enter a valid phone or WhatsApp number (e.g. +94 77 123 4567).';
  }

  const email = values.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (values.message.trim().length < 10) {
    errors.message = 'Please include a short message (at least 10 characters).';
  }

  return errors;
}

export function buildContactInquirySummary(values: ContactFormValues): string {
  return [
    'Hi EZVIZ WiFi.lk Support Team,',
    '',
    `Name: ${values.fullName.trim()}`,
    `Phone / WhatsApp: ${values.phone.trim()}`,
    `Email: ${values.email.trim()}`,
    `Inquiry Type: ${values.inquiryType}`,
    '',
    `Message: ${values.message.trim()}`,
  ].join('\n');
}
