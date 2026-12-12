import { Product, ProductCategory, STORE_INFO } from '../data/products';
import { CONTACT_FAQ_ITEMS } from './contactLogic';
import { StorePage } from './storeLogic';

export interface ProductAltTextInput {
  title: string;
  variant?: string | null;
  category?: ProductCategory;
  categoryLabel?: string;
  shortSpec?: string;
  viewIndex?: number;
}

export interface PageSeoMetadata {
  title: string;
  description: string;
  ogType: 'website' | 'product';
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogSiteName: string;
  canonicalPath: string;
  jsonLd: Record<string, unknown>[];
  productJsonLd?: Record<string, unknown> | null;
}

export interface BuildPageSeoInput {
  page: StorePage;
  product?: Product | null;
  productTitle?: string | null;
  selectedVariantLabel?: string | null;
  activePrice?: number | null;
  activeSku?: string | null;
  inStock?: boolean | null;
  warrantyLabel?: string | null;
  summary?: string | null;
  origin?: string;
}

export const SITE_NAME = 'EZVIZ WiFi Nugegoda';
export const CANONICAL_ORIGIN = 'https://www.ezvizwifi.lk';
const DEFAULT_ORIGIN = CANONICAL_ORIGIN;
const DEFAULT_OG_IMAGE = '/logo.png';

const CATEGORY_DESCRIPTOR_MAP: Record<ProductCategory, string> = {
  indoor: 'Smart Indoor Security Camera',
  'outdoor-ptz': 'Outdoor Pan & Tilt WiFi Security Camera',
  'dual-bullet': 'Dual-Lens Outdoor WiFi Security Camera',
  'poe-4g': '4G & PoE Smart Security Camera',
  'solar-battery': '4G Solar Battery Security Camera',
  'smart-locks': 'Smart WiFi Digital Door Lock',
  doorbell: 'Smart WiFi Video Doorbell',
  'smart-cleaning': 'EZVIZ Smart Robot Vacuum & Cleaner',
  'smart-home': 'EZVIZ Smart Home Device',
  sensors: 'EZVIZ Smart Security Sensor',
  'memory-cards': 'Original High-Speed microSD Memory Card',
  'nvr-storage': 'EZVIZ Security Storage & NVR Recorder',
};

function cleanVariantForSeo(variant?: string | null): string {
  const trimmed = (variant || '').trim();
  if (!trimmed) return '';
  if (/^default(\s+title)?$/i.test(trimmed)) return '';
  return trimmed;
}

/**
 * Automatic Alt Text Protocol for every camera image fetched from Shopify.
 * Generates descriptive, search-friendly alt text using exact product title,
 * active variant (when non-default), and smart security camera context.
 */
export function buildProductImageAltText({
  title,
  variant,
  category,
  categoryLabel,
  shortSpec,
  viewIndex,
}: ProductAltTextInput): string {
  const cleanTitle = (title || 'EZVIZ Security Camera')
    .replace(/\s+/g, ' ')
    .trim();
  const cleanVariant = cleanVariantForSeo(variant);

  // Pick a clean camera descriptor matching the category or inferred from title
  let descriptor = category ? CATEGORY_DESCRIPTOR_MAP[category] : '';
  if (!descriptor) {
    const haystack = `${cleanTitle} ${categoryLabel || ''} ${shortSpec || ''}`.toLowerCase();
    if (/(lock|doorbell|intercom|hp7|hp5|db2|dl\d)/i.test(haystack)) {
      descriptor = 'Smart WiFi Doorbell & Security Lock';
    } else if (/(nvr|microsd|sd card|gateway|x5s|x6)/i.test(haystack)) {
      descriptor = 'EZVIZ Security Storage Accessory';
    } else if (/(4g|solar|battery|eb8|hb8|eb3|eb5|cb)/i.test(haystack)) {
      descriptor = '4G Solar Battery Security Camera';
    } else if (/(dual|h9c|h90|h7c|h80x)/i.test(haystack)) {
      descriptor = 'Dual-Lens Smart Security Camera';
    } else if (/(indoor|h6c|c6n|ty1|h1c|bm1|e4p)/i.test(haystack)) {
      descriptor = 'Smart Indoor Security Camera';
    } else {
      descriptor = 'Smart WiFi Security Camera';
    }
  }

  const titleLower = cleanTitle.toLowerCase();
  const alreadyHasCameraWord =
    titleLower.includes('security camera') ||
    titleLower.includes('wifi camera') ||
    titleLower.includes('doorbell') ||
    titleLower.includes('smart lock') ||
    titleLower.includes('nvr');

  const baseName = cleanVariant ? `${cleanTitle} (${cleanVariant})` : cleanTitle;
  const fullDescriptor = alreadyHasCameraWord
    ? baseName
    : `${baseName} ${descriptor}`;

  if (typeof viewIndex === 'number' && viewIndex > 0) {
    return `${fullDescriptor} — View ${viewIndex + 1}`;
  }

  return fullDescriptor;
}

/**
 * Truncates text cleanly on a word boundary to guarantee strict SEO character limits.
 */
export function clampSeoLength(text: string, maxLength: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) return normalized;
  const slice = normalized.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > maxLength * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[,.;:|\-–—\s]+$/, '')}.`;
}

function stripHtmlToPlainText(raw?: string | null): string {
  if (!raw) return '';
  return raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveProductBrand(vendor?: string | null, title?: string | null): string {
  const cleanVendor = (vendor || '').trim();
  if (!cleanVendor || /ezviz/i.test(cleanVendor)) {
    if (title && /\bkingston\b/i.test(title)) return 'Kingston';
    if (title && /\blexar\b/i.test(title)) return 'Lexar';
    return 'EZVIZ';
  }
  return cleanVendor;
}

function toAbsoluteUrl(urlOrPath: string, origin: string): string {
  if (/^https?:\/\//i.test(urlOrPath)) {
    return urlOrPath;
  }
  const normalizedPath = urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`;
  return `${origin}${normalizedPath}`;
}

function buildLocalBusinessSchema(origin: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'ElectronicsStore'],
    name: SITE_NAME,
    alternateName: 'EZVIZWIFI Nugegoda',
    url: origin,
    logo: `${origin}/logo.png`,
    image: `${origin}/logo.png`,
    telephone: '+94742854085',
    email: STORE_INFO.email,
    priceRange: 'LKR',
    currenciesAccepted: 'LKR',
    paymentAccepted:
      'Visa, Mastercard, PayHere, Bank Transfer, KOKO Pay, Store Pickup',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '75C Mirihana Road',
      addressLocality: 'Nugegoda',
      addressRegion: 'Western Province',
      postalCode: '10250',
      addressCountry: 'LK',
    },
    areaServed: {
      '@type': 'Country',
      name: 'Sri Lanka',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '09:00',
        closes: '20:00',
      },
    ],
  };
}

export function buildProductSeoTitle(productName: string): string {
  const cleanName = (productName || 'EZVIZ Security Camera')
    .replace(/\s+/g, ' ')
    .trim();
  return `${cleanName} Price in Sri Lanka | EZVIZ WiFi Nugegoda`;
}

export function buildProductSeoDescription(
  product: Product,
  selectedVariantLabel?: string | null,
  activePrice?: number | null,
  warrantyLabel?: string | null,
  summaryText?: string | null
): string {
  const priceVal =
    typeof activePrice === 'number' && activePrice > 0
      ? activePrice
      : product.basePrice;
  const pricePhrase =
    priceVal > 0 ? `Rs. ${Math.round(priceVal).toLocaleString('en-LK')}` : '';
  const variant = cleanVariantForSeo(selectedVariantLabel);
  const nameWithVariant = variant
    ? `${product.name} (${variant})`
    : product.name;

  const warranty = (warrantyLabel || product.warranty || '2-Year EZVIZ Warranty')
    .replace(/\s+/g, ' ')
    .trim();

  const summary = stripHtmlToPlainText(
    summaryText || product.description || product.tagline || product.shortSpec
  );

  const leadParts = [
    pricePhrase ? `${nameWithVariant} — ${pricePhrase}` : nameWithVariant,
    warranty,
  ];
  const prefix = `${leadParts.join(' | ')}.`;

  if (summary) {
    return clampSeoLength(`${prefix} ${summary}`, 160);
  }

  return clampSeoLength(
    `${prefix} Genuine stock at EZVIZ WiFi Nugegoda with islandwide Sri Lanka delivery & KOKO/card payments.`,
    160
  );
}

/**
 * Builds unique Meta Titles, Meta Descriptions, OpenGraph/Twitter tags,
 * clean canonical paths, and Schema.org JSON-LD for every route on EZVIZ WiFi Nugegoda.
 */
export function buildPageSeoMeta({
  page,
  product,
  productTitle,
  selectedVariantLabel,
  activePrice,
  activeSku,
  inStock,
  warrantyLabel,
  summary,
  origin = DEFAULT_ORIGIN,
}: BuildPageSeoInput): PageSeoMetadata {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const localBusiness = buildLocalBusinessSchema(cleanOrigin);

  if (page === 'product' && product) {
    const resolvedName = (productTitle || product.name || 'EZVIZ Security Camera')
      .replace(/\s+/g, ' ')
      .trim();
    const productForMeta =
      resolvedName !== product.name ? { ...product, name: resolvedName } : product;

    const title = buildProductSeoTitle(resolvedName);
    const description = buildProductSeoDescription(
      productForMeta,
      selectedVariantLabel,
      activePrice,
      warrantyLabel,
      summary
    );
    const handle = product.shopifyHandle || product.id;
    const priceValue =
      typeof activePrice === 'number' && activePrice > 0
        ? activePrice
        : product.basePrice;
    const isAvailable =
      typeof inStock === 'boolean' ? inStock : Boolean(product.inStock);
    const ogImage = toAbsoluteUrl(product.image || DEFAULT_OG_IMAGE, cleanOrigin);
    const schemaDescription =
      stripHtmlToPlainText(summary || product.description || product.tagline) ||
      description;
    const brandName = resolveProductBrand(product.vendor, resolvedName);
    const resolvedSku = (activeSku || product.sku || handle || '').trim();
    const formattedPrice =
      priceValue > 0
        ? Number.isInteger(priceValue)
          ? String(priceValue)
          : priceValue.toFixed(2)
        : '0';

    const productSchema: Record<string, unknown> = {
      '@context': 'https://schema.org/',
      '@type': 'Product',
      name: resolvedName,
      image: ogImage,
      description: clampSeoLength(schemaDescription, 500),
      sku: resolvedSku,
      brand: {
        '@type': 'Brand',
        name: brandName,
      },
      offers: {
        '@type': 'Offer',
        url: `${cleanOrigin}/products/${encodeURIComponent(handle)}`,
        priceCurrency: product.currencyCode || 'LKR',
        price: formattedPrice,
        availability: isAvailable
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
      },
    };

    return {
      title,
      description,
      ogType: 'product',
      ogTitle: title,
      ogDescription: description,
      ogImage,
      ogSiteName: SITE_NAME,
      canonicalPath: `/products/${encodeURIComponent(handle)}`,
      jsonLd: [localBusiness],
      productJsonLd: productSchema,
    };
  }

  if (page === 'products') {
    const title = 'EZVIZ CCTV Price in Sri Lanka | WiFi Cameras Nugegoda';
    const description =
      'Browse live EZVIZ CCTV price in Sri Lanka at our Nugegoda showroom. Shop smart home security, dual-lens, indoor, outdoor & 4G solar cameras with fast delivery.';
    return {
      title,
      description,
      ogType: 'website',
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
      ogSiteName: SITE_NAME,
      canonicalPath: '/products',
      jsonLd: [localBusiness],
    };
  }

  if (page === 'about') {
    const title = 'About EZVIZ Sri Lanka | WiFi Camera Nugegoda Experts';
    const description =
      'Discover EZVIZ WiFi Nugegoda — Sri Lanka’s trusted smart home security specialist for genuine EZVIZ cameras, local warranty support & islandwide delivery.';
    return {
      title,
      description,
      ogType: 'website',
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
      ogSiteName: SITE_NAME,
      canonicalPath: '/about',
      jsonLd: [localBusiness],
    };
  }

  if (page === 'contact') {
    const title = 'Contact EZVIZ Nugegoda | WiFi Camera Support Sri Lanka';
    const description =
      'Contact our WiFi camera Nugegoda store for EZVIZ Sri Lanka stock checks, CCTV price quotes, smart home security advice, WhatsApp support & local warranty.';
    const faqSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: CONTACT_FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    };
    return {
      title,
      description,
      ogType: 'website',
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
      ogSiteName: SITE_NAME,
      canonicalPath: '/contact',
      jsonLd: [faqSchema, localBusiness],
    };
  }

  if (page === 'refund-policy') {
    const title = 'Return, Refund & Warranty Policy | EZVIZWIFI Nugegoda';
    const description =
      'Review our 7-day DOA/sealed return window, 2-Year EZVIZ camera warranty, and 5–10 business day refund processing via PayHere or bank transfer at ezvizwifi.lk.';
    return {
      title,
      description,
      ogType: 'website',
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
      ogSiteName: SITE_NAME,
      canonicalPath: '/refund-policy',
      jsonLd: [localBusiness],
    };
  }

  if (page === 'privacy-policy') {
    const title = 'Privacy Policy | EZVIZWIFI Nugegoda Sri Lanka';
    const description =
      'Learn how EZVIZWIFI Nugegoda protects your personal data, secures online Visa & Mastercard payments via PayHere, and handles order information.';
    return {
      title,
      description,
      ogType: 'website',
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
      ogSiteName: SITE_NAME,
      canonicalPath: '/privacy-policy',
      jsonLd: [localBusiness],
    };
  }

  if (page === 'terms') {
    const title = 'Terms & Conditions | EZVIZWIFI Nugegoda Sri Lanka';
    const description =
      'Terms & Conditions for ezvizwifi.lk covering LKR pricing, PayHere Card & Bank Transfer payments (no COD), delivery, warranty & Sri Lankan law.';
    return {
      title,
      description,
      ogType: 'website',
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
      ogSiteName: SITE_NAME,
      canonicalPath: '/terms',
      jsonLd: [localBusiness],
    };
  }

  // Default: Home page
  const title =
    'EZVIZ WiFi Nugegoda | Genuine EZVIZ Security Cameras & Smart Home Sri Lanka';
  const description =
    'Shop genuine EZVIZ Wi-Fi security cameras with 2-year local warranty in Sri Lanka. Nugegoda store pickup, islandwide delivery & card/KOKO payments.';
  const websiteSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: cleanOrigin,
    description,
  };

  return {
    title,
    description,
    ogType: 'website',
    ogTitle: title,
    ogDescription: description,
    ogImage: `${cleanOrigin}${DEFAULT_OG_IMAGE}`,
    ogSiteName: SITE_NAME,
    canonicalPath: '/',
    jsonLd: [websiteSchema, localBusiness],
  };
}
