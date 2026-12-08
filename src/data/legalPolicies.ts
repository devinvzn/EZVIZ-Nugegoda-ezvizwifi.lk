export type LegalPolicyPageId = 'refund-policy' | 'privacy-policy' | 'terms';

export interface PolicyHighlight {
  label: string;
  value: string;
}

export interface PolicySection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalPolicyDocument {
  id: LegalPolicyPageId;
  path: `/${LegalPolicyPageId}`;
  shortLabel: string;
  title: string;
  eyebrow: string;
  subtitle: string;
  effectiveDate: string;
  lastUpdated: string;
  highlights: PolicyHighlight[];
  sections: PolicySection[];
}

export const OFFICIAL_BUSINESS_INFO = {
  businessName: 'EZVIZWIFI Nugegoda',
  websiteDisplay: 'www.ezvizwifi.lk',
  websiteUrl: 'https://www.ezvizwifi.lk',
  addressShort: '75A Mirihana Rd, Nugegoda 10250',
  addressFull: '75A Mirihana Rd, Nugegoda 10250, Sri Lanka',
  phoneLocal: '074 285 4085',
  phoneInternational: '+94 74 285 4085',
  phoneTelHref: 'tel:+94742854085',
  whatsappDigits: '94742854085',
  whatsappHref: 'https://wa.me/94742854085',
  email: 'info@ezvizwifi.lk',
  emailHref: 'mailto:info@ezvizwifi.lk',
  storeHours: 'Open daily until 8:00 PM',
  storeHoursDetailed: 'Open Daily · 9:00 AM – 8:00 PM (7 Days a Week)',
  jurisdiction: 'Democratic Socialist Republic of Sri Lanka',
} as const;

export const LEGAL_POLICY_LINKS: ReadonlyArray<{
  id: LegalPolicyPageId;
  path: `/${LegalPolicyPageId}`;
  footerLabel: string;
  title: string;
}> = [
  {
    id: 'refund-policy',
    path: '/refund-policy',
    footerLabel: 'Return & Refund Policy',
    title: 'Return, Refund & Warranty Policy',
  },
  {
    id: 'privacy-policy',
    path: '/privacy-policy',
    footerLabel: 'Privacy Policy',
    title: 'Privacy Policy',
  },
  {
    id: 'terms',
    path: '/terms',
    footerLabel: 'Terms & Conditions',
    title: 'Terms & Conditions',
  },
] as const;

export const LEGAL_POLICIES: Record<LegalPolicyPageId, LegalPolicyDocument> = {
  'refund-policy': {
    id: 'refund-policy',
    path: '/refund-policy',
    shortLabel: 'Return & Refund Policy',
    title: 'Return, Refund & Warranty Policy',
    eyebrow: 'Customer Protection & Warranty',
    subtitle:
      'Transparent return, exchange, refund, and 2-Year Warranty terms for all purchases made through www.ezvizwifi.lk and EZVIZWIFI Nugegoda.',
    effectiveDate: 'January 1, 2026',
    lastUpdated: 'December 2026',
    highlights: [
      { label: 'Return / Exchange Window', value: '7 Days (DOA or Sealed)' },
      { label: 'Camera Warranty', value: '2-Year Local Warranty' },
      { label: 'Refund Processing', value: '5–10 Business Days' },
      { label: 'Payment Methods', value: 'PayHere & Bank Transfer (No COD)' },
    ],
    sections: [
      {
        id: 'overview',
        heading: '1. Policy Scope & Merchant Identity',
        paragraphs: [
          `This Return, Refund & Warranty Policy applies to all online orders placed on ${OFFICIAL_BUSINESS_INFO.websiteDisplay} and walk-in purchases completed at ${OFFICIAL_BUSINESS_INFO.businessName}, located at ${OFFICIAL_BUSINESS_INFO.addressFull}.`,
          'Every EZVIZ security camera and storage accessory supplied by us is 100% genuine, factory-sealed, and serial-number verified before dispatch or showroom handover.',
        ],
      },
      {
        id: 'return-exchange-window',
        heading: '2. 7-Day Return & Exchange Window',
        paragraphs: [
          'Customers are eligible to request a return or direct replacement within 7 calendar days from the date of delivery or showroom pickup under the following conditions:',
        ],
        bullets: [
          'Dead on Arrival (DOA) or Manufacturing Defect: If an item fails to power on, cannot initialize, or exhibits a verified hardware defect upon unboxing, we will replace the unit or issue a full refund after technical inspection.',
          'Unopened & Factory-Sealed Items: Change-of-mind returns or model exchanges are accepted within 7 days only if the product remains completely unopened, unused, and in its original factory-sealed packaging with unbroken security seals, manuals, mounting accessories, and original invoice.',
          'Wrong or Damaged Item Received: If you receive an incorrect model or transit-damaged parcel, notify us within 24 hours of delivery with photos or an unboxing video via WhatsApp (+94 74 285 4085 / 074 285 4085) or email (info@ezvizwifi.lk).',
        ],
      },
      {
        id: 'non-returnable-items',
        heading: '3. Non-Returnable Conditions',
        paragraphs: [
          'To protect product integrity and device security for all buyers, the following items cannot be returned for change of mind once opened:',
        ],
        bullets: [
          'Cameras or smart home devices that have been unboxed, powered on, mounted, or paired/bound to an EZVIZ cloud account (unless verified DOA or faulty).',
          'Opened microSD memory cards (Kingston / Lexar) or storage media whose blister seals have been broken, unless defective on arrival.',
          'Items returned with missing original packaging, power adapters, brackets, QR verification manuals, or tampered serial numbers.',
          'Products damaged due to improper installation, incorrect voltage, moisture ingress from unsealed cable joints, drops, or unauthorized repair.',
        ],
      },
      {
        id: 'warranty-coverage',
        heading: '4. 2-Year Local Hardware Warranty',
        paragraphs: [
          'Eligible EZVIZ cameras purchased from EZVIZWIFI Nugegoda carry a 2-Year Warranty covering manufacturing and internal hardware defects from the date of invoice.',
          'Warranty eligibility is validated using the original purchase invoice and the factory serial number printed on the device and retail box.',
        ],
        bullets: [
          'Covered: Internal camera sensor, Wi-Fi/4G module, pan-and-tilt motor, IR/night-vision LEDs, and mainboard manufacturing faults under normal indoor/outdoor operating conditions.',
          'Not Covered: Physical impact damage, lightning or power-surge damage, burn marks, water ingress caused by improper weatherproofing of power/LAN connectors, pest damage, cosmetic wear, or firmware/hardware tampering by unauthorized third parties.',
          'Accessories & Consumables: Power adapters, cables, and third-party microSD memory cards carry their respective manufacturer warranty terms stated on your invoice.',
          'Service & Resolution: Approved warranty claims are inspected by our Nugegoda technical desk and resolved via official repair or unit replacement depending on fault diagnosis and stock availability.',
        ],
      },
      {
        id: 'refund-processing',
        heading: '5. Refund Processing & Timelines (5–10 Business Days)',
        paragraphs: [
          'Once a returned item is received at our Nugegoda showroom and passes physical and serial-number inspection, we will send you confirmation via WhatsApp or email.',
          'Approved refunds are processed within 5–10 business days via the original payment channel:',
        ],
        bullets: [
          'Online Card & LankaQR Payments (PayHere): Refunds for orders paid by Visa, Mastercard, or LankaQR through the PayHere payment gateway are reversed directly to the original card or LankaQR bank account via PayHere. Depending on your issuing bank, reflection on your statement takes 5–10 business days.',
          'Direct Bank Transfer Orders: Refunds for bank transfer orders are remitted via CEFTS / SLIPS to the customer’s verified Sri Lankan bank account within 5–10 business days.',
          'No Cash on Delivery (COD): EZVIZWIFI Nugegoda operates exclusively on verified prepaid payment methods (Online Card / LankaQR via PayHere and Bank Transfer) and does not offer Cash on Delivery.',
          'Order Cancellations: Confirmed orders may be cancelled prior to courier dispatch for a full refund processed within 5–10 business days. Delivery fees are non-refundable once an order has been dispatched unless the item is DOA or incorrectly supplied.',
        ],
      },
      {
        id: 'how-to-claim',
        heading: '6. How to Initiate a Return, Refund, or Warranty Claim',
        paragraphs: [
          'To submit a return, exchange, or 2-Year Warranty claim, please contact EZVIZWIFI Nugegoda with your order number, invoice copy, device serial number, and a brief description of the issue:',
        ],
        bullets: [
          `Showroom Drop-Off / Courier Return Address: ${OFFICIAL_BUSINESS_INFO.businessName}, ${OFFICIAL_BUSINESS_INFO.addressFull}`,
          `Phone / WhatsApp: ${OFFICIAL_BUSINESS_INFO.phoneInternational} (${OFFICIAL_BUSINESS_INFO.phoneLocal})`,
          `Email: ${OFFICIAL_BUSINESS_INFO.email}`,
          `Store Hours: ${OFFICIAL_BUSINESS_INFO.storeHoursDetailed}`,
        ],
      },
      {
        id: 'governing-law',
        heading: '7. Governing Law',
        paragraphs: [
          `This Return, Refund & Warranty Policy is governed by and construed in accordance with the laws of the ${OFFICIAL_BUSINESS_INFO.jurisdiction}, and any disputes shall be subject to the exclusive jurisdiction of the courts of Sri Lanka.`,
        ],
      },
    ],
  },

  'privacy-policy': {
    id: 'privacy-policy',
    path: '/privacy-policy',
    shortLabel: 'Privacy Policy',
    title: 'Privacy Policy',
    eyebrow: 'Data Protection & Payment Security',
    subtitle:
      'How EZVIZWIFI Nugegoda collects, uses, safeguards, and handles your personal and transaction data on www.ezvizwifi.lk.',
    effectiveDate: 'January 1, 2026',
    lastUpdated: 'December 2026',
    highlights: [
      { label: 'Payment Gateway', value: 'PayHere (PCI-DSS Compliant)' },
      { label: 'Card Data Storage', value: 'Zero Card Details Stored Locally' },
      { label: 'Data Controller', value: 'EZVIZWIFI Nugegoda' },
      { label: 'Jurisdiction', value: 'Sri Lankan Law' },
    ],
    sections: [
      {
        id: 'introduction',
        heading: '1. Who We Are',
        paragraphs: [
          `${OFFICIAL_BUSINESS_INFO.businessName} ("we", "our", "us"), operating ${OFFICIAL_BUSINESS_INFO.websiteDisplay} from ${OFFICIAL_BUSINESS_INFO.addressFull}, is committed to protecting the privacy and security of our customers' personal information in compliance with applicable Sri Lankan data protection laws.`,
          'By browsing www.ezvizwifi.lk, placing an order, or contacting our sales and technical desk, you agree to the practices described in this Privacy Policy.',
        ],
      },
      {
        id: 'information-collected',
        heading: '2. Information We Collect',
        paragraphs: [
          'We only collect personal information necessary to process your order, arrange delivery, register warranty coverage, and provide technical support:',
        ],
        bullets: [
          'Identity & Contact Data: Full name, phone / WhatsApp number, and email address.',
          'Delivery & Fulfillment Data: Shipping street address, city, district, and showroom pickup instructions.',
          'Order & Warranty Records: Purchased product models, device serial numbers, invoice history, and warranty claim correspondence.',
          'Technical & Browsing Data: Essential browser session state (such as shopping cart items), device type, and anonymized storefront performance metrics.',
        ],
      },
      {
        id: 'payhere-payment-security',
        heading: '3. Online Payments & PayHere Security',
        paragraphs: [
          'All online card payments (Visa, Mastercard) and LankaQR transactions on www.ezvizwifi.lk are processed securely through PayHere, a Central Bank of Sri Lanka–approved, PCI-DSS compliant payment gateway.',
          'EZVIZWIFI Nugegoda never collects, accesses, or stores your full credit/debit card numbers, expiration dates, CVV security codes, or banking PINs on our servers. All payment credentials are encrypted and transmitted directly between your browser and PayHere’s secured payment infrastructure.',
          'For Direct Bank Transfer payments, we only verify your submitted deposit reference or transfer slip to confirm settlement of your order. Please note that Cash on Delivery (COD) is not offered.',
        ],
      },
      {
        id: 'how-we-use-data',
        heading: '4. How We Use Your Information',
        paragraphs: [
          'Your personal data is used strictly for legitimate retail and support purposes:',
        ],
        bullets: [
          'Confirming order availability, issuing tax/warranty invoices, and processing refunds within 5–10 business days via PayHere or bank transfer when applicable.',
          'Dispatching parcels via trusted Sri Lankan islandwide courier partners and sending WhatsApp/SMS delivery updates.',
          'Validating 7-day return requests and administering your 2-Year Warranty on eligible EZVIZ cameras.',
          'Providing requested technical assistance for EZVIZ mobile app setup, Wi-Fi/4G pairing, and firmware guidance.',
          'Complying with statutory accounting, tax, fraud-prevention, and regulatory obligations in Sri Lanka.',
        ],
      },
      {
        id: 'data-sharing',
        heading: '5. Third-Party Sharing & Camera Privacy',
        paragraphs: [
          'We never sell, rent, or trade your personal information to third-party marketers. Limited data is shared solely with essential service providers required to fulfill your order:',
        ],
        bullets: [
          'Payment Processing: PayHere (for Visa, Mastercard, and LankaQR transaction authorization and refund processing).',
          'Courier & Logistics Partners: Domestic Sri Lankan delivery carriers receive only your name, delivery address, and phone number to complete parcel handover.',
          'EZVIZ Camera Footage Privacy: Video recordings captured by your EZVIZ camera are stored locally on your own microSD card or encrypted within your private EZVIZ user account. EZVIZWIFI Nugegoda has zero access to your live camera feeds, account passwords, or recorded footage.',
        ],
      },
      {
        id: 'cookies-retention',
        heading: '6. Cookies, Data Retention & Security',
        paragraphs: [
          'We use essential cookies and browser local storage to preserve your shopping cart, display live LKR pricing, and ensure smooth site navigation. You may manage or clear cookies at any time in your browser settings.',
          'Order and serial-number records are retained for at least the duration of the 2-Year Warranty period and as required by Sri Lankan commercial and tax regulations, protected through encrypted HTTPS connections and restricted staff access.',
        ],
      },
      {
        id: 'your-rights-contact',
        heading: '7. Your Rights & Privacy Contact',
        paragraphs: [
          'Under applicable Sri Lankan law, you have the right to request access to the personal information we hold about you, ask for inaccurate details to be corrected, or opt out of promotional newsletters at any time.',
          `To submit any privacy inquiry or data request, contact ${OFFICIAL_BUSINESS_INFO.businessName} at ${OFFICIAL_BUSINESS_INFO.email}, call or WhatsApp ${OFFICIAL_BUSINESS_INFO.phoneInternational} (${OFFICIAL_BUSINESS_INFO.phoneLocal}), or write to ${OFFICIAL_BUSINESS_INFO.addressFull}.`,
        ],
      },
    ],
  },

  terms: {
    id: 'terms',
    path: '/terms',
    shortLabel: 'Terms & Conditions',
    title: 'Terms & Conditions',
    eyebrow: 'Storefront Terms of Service',
    subtitle:
      'Official terms governing website use, orders, PayHere & bank transfer payments, delivery, and warranty at www.ezvizwifi.lk.',
    effectiveDate: 'January 1, 2026',
    lastUpdated: 'December 2026',
    highlights: [
      { label: 'Currency', value: 'Sri Lankan Rupees (LKR)' },
      { label: 'Accepted Payments', value: 'Visa, Mastercard, LankaQR, Bank Transfer' },
      { label: 'Cash on Delivery', value: 'Not Offered (Prepaid Only)' },
      { label: 'Governing Law', value: 'Laws of Sri Lanka' },
    ],
    sections: [
      {
        id: 'acceptance-merchant',
        heading: '1. Acceptance of Terms & Business Details',
        paragraphs: [
          `Welcome to ${OFFICIAL_BUSINESS_INFO.websiteDisplay}, operated by ${OFFICIAL_BUSINESS_INFO.businessName}, located at ${OFFICIAL_BUSINESS_INFO.addressFull}. By accessing our website, placing an order, or purchasing from our Nugegoda showroom, you agree to be bound by these Terms & Conditions.`,
          `If you have questions before ordering, contact our desk at ${OFFICIAL_BUSINESS_INFO.phoneInternational} (${OFFICIAL_BUSINESS_INFO.phoneLocal}) or ${OFFICIAL_BUSINESS_INFO.email}.`,
        ],
      },
      {
        id: 'products-pricing',
        heading: '2. Products, Pricing & Stock Availability',
        paragraphs: [
          'All product prices displayed on www.ezvizwifi.lk are quoted in Sri Lankan Rupees (LKR) and are subject to change without prior notice based on distributor pricing and promotional campaigns.',
          'While we synchronize live stock availability from our inventory catalog, an order is formally accepted only once payment is verified and stock allocation is confirmed. If an item becomes unexpectedly unavailable after payment, we will offer an immediate equivalent alternative or process a full refund within 5–10 business days.',
        ],
      },
      {
        id: 'payment-methods-no-cod',
        heading: '3. Accepted Payment Methods (No Cash on Delivery)',
        paragraphs: [
          'To ensure fast, verified dispatch of genuine factory-sealed electronics across Sri Lanka, EZVIZWIFI Nugegoda accepts the following payment methods:',
        ],
        bullets: [
          'Online Card Payments via PayHere: Visa and Mastercard credit and debit cards processed securely through the PayHere payment gateway.',
          'LankaQR via PayHere: Instant QR payments via supported Sri Lankan mobile banking and digital wallet apps.',
          'Direct Bank Transfer: Direct electronic transfer (CEFTS / SLIPS / online banking) to our official business bank account, confirmed via transfer receipt on WhatsApp or email.',
          'No Cash on Delivery (COD): We strictly do not offer Cash on Delivery for courier shipments. All couriered orders must be settled in advance via PayHere (Card / LankaQR) or verified Bank Transfer prior to dispatch.',
        ],
      },
      {
        id: 'delivery-pickup',
        heading: '4. Delivery & Nugegoda Showroom Pickup',
        paragraphs: [
          'Orders confirmed with cleared payment are packed in tamper-evident packaging and fulfilled through one of the following options:',
        ],
        bullets: [
          'Colombo & Suburbs Delivery: Same-day or next-working-day dispatch for verified orders.',
          'Islandwide Sri Lanka Courier: Tracked domestic courier delivery across all districts typically within 1–3 working days (excluding public holidays).',
          `Nugegoda Showroom Pickup: Collect your verified order in person at ${OFFICIAL_BUSINESS_INFO.addressFull} (${OFFICIAL_BUSINESS_INFO.storeHours}). Please bring your order confirmation and valid ID when collecting prepaid orders.`,
        ],
      },
      {
        id: 'returns-refunds-warranty',
        heading: '5. Returns, Refunds & 2-Year Warranty',
        paragraphs: [
          'Eligible EZVIZ cameras include a 2-Year local hardware warranty against manufacturing defects, and all orders are covered by our 7-day return/exchange window for Dead on Arrival (DOA) or unopened factory-sealed items.',
          'Approved refunds are processed within 5–10 business days via PayHere (back to the original card or LankaQR account) or bank transfer. Full eligibility rules and claim instructions are detailed in our Return, Refund & Warranty Policy at www.ezvizwifi.lk/refund-policy.',
        ],
      },
      {
        id: 'customer-responsibilities',
        heading: '6. Customer Responsibilities & Proper Use',
        paragraphs: [
          'Customers are responsible for providing accurate delivery addresses, reachable Sri Lankan contact numbers, and valid email addresses at checkout.',
          'Customers must install and operate security cameras in compliance with applicable Sri Lankan laws and neighborhood privacy norms, and ensure outdoor power/network junctions are properly weatherproofed.',
        ],
      },
      {
        id: 'ip-liability',
        heading: '7. Intellectual Property & Limitation of Liability',
        paragraphs: [
          'All EZVIZ trademarks, product names, and official visuals belong to their respective owners. Original storefront design, copy, and photography on www.ezvizwifi.lk remain the property of EZVIZWIFI Nugegoda.',
          'To the fullest extent permitted by Sri Lankan law, EZVIZWIFI Nugegoda shall not be liable for indirect, incidental, or consequential damages arising from internet outages, Wi-Fi/4G network interruptions, third-party cloud service downtime, or improper self-installation. Our total liability for any product claim is limited to the purchase price paid for the specific item.',
        ],
      },
      {
        id: 'governing-law-disputes',
        heading: '8. Governing Law & Amendments',
        paragraphs: [
          `These Terms & Conditions and any transactions conducted on ${OFFICIAL_BUSINESS_INFO.websiteDisplay} are governed by and interpreted under the laws of the ${OFFICIAL_BUSINESS_INFO.jurisdiction}. Any disputes arising under these terms shall fall under the exclusive jurisdiction of the competent courts of Sri Lanka.`,
          'We reserve the right to update these Terms & Conditions at any time; updated terms take effect immediately upon publication on this page.',
        ],
      },
    ],
  },
};

export function isLegalPolicyPage(page: string): page is LegalPolicyPageId {
  return page === 'refund-policy' || page === 'privacy-policy' || page === 'terms';
}
