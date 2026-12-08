import { Product, ProductCategory } from '../data/products';
import { getProductHandle } from './pdpLogic';

export interface ShowcaseProductMatcher {
  preferredHandles?: readonly string[];
  matchKeywords: readonly string[];
  fallbackCategories?: readonly ProductCategory[];
  allowAccessories?: boolean;
}

export interface AdvantageSlideItem {
  id: string;
  productId: string;
  preferredHandles: readonly string[];
  matchKeywords: readonly string[];
  fallbackCategory: ProductCategory;
  theme: 'cyan' | 'indigo';
  imageSide: 'left' | 'right';
  imageUrl: string;
  imageAlt: string;
  tilted?: boolean;
  eyebrow: string;
  headlineStat?: string;
  title: string;
  description: string;
}

export interface LuxuryBuyerReview {
  id: string;
  name: string;
  city: string;
  role: string;
  avatarUrl: string;
  modelName: string;
  quote: string;
}

export interface InteractiveFeatureTab {
  id: 'video-clarity' | 'night-vision' | 'weatherproof' | 'smart-connectivity';
  label: string;
  title: string;
  keySpec: string;
  secondarySpec: string;
  description: string;
  cameraImageUrl: string;
  productId: string;
  preferredHandles: readonly string[];
  matchKeywords: readonly string[];
  fallbackCategory: ProductCategory;
  ctaLabel: string;
}

export interface NewsletterValidationResult {
  valid: boolean;
  normalizedEmail: string;
  error?: string;
}

const ACCESSORY_OR_STORAGE_PATTERN =
  /\b(memory|micro\s*sd|microsd|sd\s*card|kingston|sandisk|lexar|nvr|x5s|x6|gateway|smoke\s*sensor|sensor|rfid|access\s*card|accessories)\b/i;

function normalizeMatchToken(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Identifies storage cards, NVRs, gateways, sensors, and non-camera accessories so
 * camera showcase links never accidentally redirect to a memory card or NVR.
 */
export function isAccessoryOrStorageProduct(product: Product): boolean {
  if (
    product.category === 'nvr-storage' ||
    product.category === 'memory-cards' ||
    product.category === 'sensors'
  ) {
    return true;
  }
  const combined = `${product.name} ${product.shopifyHandle ?? ''} ${product.shortSpec ?? ''} ${product.shopifyProductType ?? ''}`;
  if (ACCESSORY_OR_STORAGE_PATTERN.test(combined)) {
    return true;
  }
  // Exact generic "card" access card product
  if (normalizeMatchToken(product.name) === 'card') {
    return true;
  }
  return false;
}

function pickBestCandidate(candidates: readonly Product[]): Product | null {
  if (candidates.length === 0) return null;
  return (
    candidates.find((p) => p.inStock && p.basePrice > 0) ??
    candidates.find((p) => p.basePrice > 0) ??
    candidates[0] ??
    null
  );
}

/**
 * Dynamically resolves the best matching live Shopify Product for any homepage
 * hero, advantage card, spotlight banner, or interactive feature tab.
 * Never falls back blindly to `products[0]` (which may be a memory card or accessory).
 */
export function resolveShowcaseProduct(
  products: readonly Product[],
  matcher: ShowcaseProductMatcher
): Product | null {
  if (!Array.isArray(products) || products.length === 0) {
    return null;
  }

  const eligibleProducts = matcher.allowAccessories
    ? products
    : products.filter((p) => !isAccessoryOrStorageProduct(p));

  if (eligibleProducts.length === 0) {
    return null;
  }

  // 1. Exact Shopify handle or ID match in priority order
  for (const rawHandle of matcher.preferredHandles ?? []) {
    const target = rawHandle.trim().toLowerCase();
    if (!target) continue;
    const stripped = target.replace(/^shopify-/, '');
    const exactMatch = eligibleProducts.find((p) => {
      const handle = p.shopifyHandle?.trim().toLowerCase();
      const id = p.id.trim().toLowerCase();
      return (
        handle === target ||
        handle === stripped ||
        id === target ||
        id === `shopify-${stripped}`
      );
    });
    if (exactMatch) {
      return exactMatch;
    }
  }

  // 2. Ordered keyword matching against live Shopify title, handle, SKU, and shortSpec
  for (const rawKeyword of matcher.matchKeywords) {
    const normalized = normalizeMatchToken(rawKeyword);
    if (!normalized) continue;
    const tokens = normalized.split(' ').filter(Boolean);

    const matches = eligibleProducts.filter((product) => {
      const haystack = normalizeMatchToken(
        `${product.name} ${product.shopifyHandle ?? ''} ${product.sku} ${product.shortSpec ?? ''}`
      );
      return tokens.every((token) => haystack.includes(token));
    });

    const best = pickBestCandidate(matches);
    if (best) {
      return best;
    }
  }

  // 3. Fallback to first matching camera category (preferring in-stock priced cameras)
  for (const category of matcher.fallbackCategories ?? []) {
    const inCategory = eligibleProducts.filter((p) => p.category === category);
    const best = pickBestCandidate(inCategory);
    if (best) {
      return best;
    }
  }

  return null;
}

/**
 * Builds a clean hash href directly to the resolved live Shopify product page,
 * or safely to the relevant Shop category if the catalog is still loading / unmatched.
 */
export function getShowcaseProductHref(
  product: Product | null,
  fallbackCategory: 'all' | ProductCategory = 'all'
): string {
  if (product) {
    return `#/products/${encodeURIComponent(getProductHandle(product))}`;
  }
  if (fallbackCategory !== 'all') {
    return `#/products?category=${encodeURIComponent(fallbackCategory)}`;
  }
  return '#/products';
}

export const SPOTLIGHT_MATCHERS: {
  dualLens: ShowcaseProductMatcher;
  panTilt: ShowcaseProductMatcher;
} = {
  dualLens: {
    preferredHandles: [
      'h90-5mp-5mp',
      'h904mp-4mp',
      'h90f-3k',
      'h80x',
      'h9c-3mp-3mp',
    ],
    matchKeywords: [
      'h90 5mp',
      'h90 4mp',
      'h90f',
      'h90',
      'h80x',
      'h9c 3mp',
      'h9c',
      'dual lens',
    ],
    fallbackCategories: ['dual-bullet', 'outdoor-ptz'],
  },
  panTilt: {
    preferredHandles: ['h8c-pro-8mp', 'h8c-pro-5mp', 'h8c-pro-3mp'],
    matchKeywords: [
      'h8c pro 8mp',
      'h8c pro 4k',
      'h8c pro 5mp',
      'h8c pro 3mp',
      'h8c pro',
      'h8c',
    ],
    fallbackCategories: ['outdoor-ptz', 'dual-bullet'],
  },
};

/**
 * Pure circular index stepper supporting positive or negative deltas.
 */
export function stepCircularIndex(
  currentIndex: number,
  delta: number,
  total: number
): number {
  if (total <= 0) return 0;
  return (((currentIndex + delta) % total) + total) % total;
}

/**
 * Returns the current 2-card pair for the Advantages Showcase carousel.
 */
export function getAdvantagePair<T>(
  slideIndex: number,
  items: readonly T[]
): [T, T] | T[] {
  if (items.length <= 2) return [...items];
  const pairCount = Math.ceil(items.length / 2);
  const safeSlide = stepCircularIndex(slideIndex, 0, pairCount);
  const firstIdx = (safeSlide * 2) % items.length;
  const secondIdx = (firstIdx + 1) % items.length;
  return [items[firstIdx], items[secondIdx]];
}

/**
 * Returns a 3-item circular window [left, centerActive, right] for the
 * "Buyers On Our Products" testimonial carousel.
 */
export function getVisibleReviewWindow<T>(
  activeIndex: number,
  items: readonly T[]
): {
  left: { item: T; index: number };
  center: { item: T; index: number };
  right: { item: T; index: number };
} | null {
  if (items.length === 0) return null;
  const centerIdx = stepCircularIndex(activeIndex, 0, items.length);
  const leftIdx = stepCircularIndex(centerIdx, -1, items.length);
  const rightIdx = stepCircularIndex(centerIdx, 1, items.length);
  return {
    left: { item: items[leftIdx], index: leftIdx },
    center: { item: items[centerIdx], index: centerIdx },
    right: { item: items[rightIdx], index: rightIdx },
  };
}

/**
 * Strict, user-friendly email validation for the Horizon Footer newsletter.
 */
export function validateNewsletterEmail(
  rawEmail: string
): NewsletterValidationResult {
  const trimmed = rawEmail.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalizedEmail: '',
      error: 'Please enter your email address.',
    };
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(trimmed)) {
    return {
      valid: false,
      normalizedEmail: trimmed,
      error: 'Enter a valid email address (for example, name@example.lk).',
    };
  }
  return {
    valid: true,
    normalizedEmail: trimmed.toLowerCase(),
  };
}

export const ADVANTAGE_CARDS: readonly AdvantageSlideItem[] = [
  {
    id: 'panoramic-360',
    productId: 'h8c-pro-8mp',
    preferredHandles: ['h8c-pro-8mp', 'ezviz-h8c-pro-4k', 'h8c-pro-5mp', 'h8c-pro-3mp'],
    matchKeywords: ['h8c pro 8mp', 'h8c pro 4k', 'h8c pro 5mp', 'h8c pro 3mp', 'h8c pro'],
    fallbackCategory: 'outdoor-ptz',
    theme: 'cyan',
    imageSide: 'left',
    imageUrl: '/src/assets/images/official/h8c-pro-4k.png',
    imageAlt: 'EZVIZ H8c Pro 4K Outdoor Pan & Tilt studio camera',
    eyebrow: 'Panoramic Coverage',
    headlineStat: '360° View',
    title: 'Zero Blind Spots Around Your Perimeter',
    description:
      'Motorized 350° pan and 80° tilt optics automatically lock onto motion and follow activity across driveways and gardens in crisp 4K detail.',
  },
  {
    id: 'color-night-ai',
    productId: 'h90-5mp-5mp',
    preferredHandles: ['h90-5mp-5mp', 'h904mp-4mp', 'h90f-3k', 'h80x', 'h9c-3mp-3mp'],
    matchKeywords: ['h90 5mp', 'h90 4mp', 'h90f', 'h90', 'h80x', 'h9c'],
    fallbackCategory: 'dual-bullet',
    theme: 'indigo',
    imageSide: 'right',
    imageUrl: '/src/assets/images/official/h90-dual.png',
    imageAlt: 'EZVIZ H90 Dual-Lens Outdoor PTZ tilted studio camera',
    tilted: true,
    eyebrow: 'Dual-Lens Intelligence',
    headlineStat: 'AI Dual-Cam',
    title: 'Smart Color Night Vision & AI Human Detection',
    description:
      'Co-detecting dual lenses distinguish people and vehicles from falling leaves, activating vivid full-color night illumination up to 40 meters.',
  },
  {
    id: 'solar-24-7',
    productId: 'eb5-4k-black',
    preferredHandles: ['eb5-4k-black', 'ezviz-eb5-4k', 'hb8c-sp-6mp-4g-wifi', 'hb8c-sp-4mp-4g-wifi'],
    matchKeywords: ['eb5 4k', 'eb5', 'hb8c sp 6mp', 'hb8c sp 4mp', 'solar'],
    fallbackCategory: 'solar-battery',
    theme: 'cyan',
    imageSide: 'left',
    imageUrl: '/src/assets/images/official/eb5-4k.png',
    imageAlt: 'EZVIZ EB5 4K Integrated Solar Wi-Fi Security Camera',
    eyebrow: 'Wire-Free Autonomy',
    headlineStat: '24/7 Guard',
    title: 'Always-On Solar Power Without Trenching',
    description:
      'Built-in high-efficiency solar charging keeps perimeter walls, estates, and holiday villas monitored continuously through Sri Lankan monsoons.',
  },
  {
    id: 'active-defense',
    productId: 'h8c-pro-5mp',
    preferredHandles: ['h8c-pro-5mp', 'h8c-pro-3mp', 'h8c-pro-8mp', 'ezviz-h8-pro-3k'],
    matchKeywords: ['h8 pro 3k', 'h8c pro 5mp', 'h8c pro 3mp', 'h8c pro'],
    fallbackCategory: 'outdoor-ptz',
    theme: 'indigo',
    imageSide: 'right',
    imageUrl: '/src/assets/images/official/h8-pro-3k.png',
    imageAlt: 'EZVIZ H8 Pro 3K Outdoor Smart Camera',
    tilted: true,
    eyebrow: 'Instant Deterrence',
    headlineStat: 'Active Guard',
    title: 'Auto-Zoom Tracking & Built-In Siren Defense',
    description:
      'Deter intruders before they approach with flashing dual spotlights, a loud acoustic siren, and crystal-clear two-way voice response from your phone.',
  },
];

export const LUXURY_BUYER_REVIEWS: readonly LuxuryBuyerReview[] = [
  {
    id: 'rev-colombo',
    name: 'Nadeesha Perera',
    city: 'Colombo',
    role: 'Homeowner · Cinnamon Gardens',
    avatarUrl: '/src/assets/images/customer_avatar_four_1796373387437.jpg',
    modelName: 'EZVIZ H8c Pro 4K',
    quote:
      'The 4K clarity at night genuinely surprised our whole family—we can read gate license plates clearly in full color, and their technician finished mounting two cameras cleanly in under two hours.',
  },
  {
    id: 'rev-kandy',
    name: 'Tharindu Senanayake',
    city: 'Kandy',
    role: 'Villa Proprietor · Peradeniya',
    avatarUrl: '/src/assets/images/customer_avatar_one_1796372201062.jpg',
    modelName: 'EZVIZ H9c Dual-Lens 3K',
    quote:
      'Covering both our driveway entrance and garden terrace with a single dual-lens unit saved us extra wiring. Instant phone alerts distinguish visitors from stray dogs with zero false alarms.',
  },
  {
    id: 'rev-galle',
    name: 'Kavindi Ratnayake',
    city: 'Galle',
    role: 'Boutique Hotel Manager · Fort',
    avatarUrl: '/src/assets/images/customer_avatar_two_1796372201697.jpg',
    modelName: 'EZVIZ H8 Pro 3K',
    quote:
      'Salt air and coastal rain ruined our older CCTV units within a year. These sealed EZVIZ cameras run effortlessly over Wi-Fi, and two-way talk lets our reception greet late arrivals right from the app.',
  },
  {
    id: 'rev-nugegoda',
    name: 'Dinesh Jayawardena',
    city: 'Nugegoda',
    role: 'Civil Engineer · Pagoda Road',
    avatarUrl: '/src/assets/images/customer_avatar_five_1796373388280.jpg',
    modelName: 'EZVIZ EB5 4K Solar',
    quote:
      'Ordered directly through ezvizwifi.lk and picked up sealed original stock at Mirihana Road the same afternoon. Setup on the EZVIZ mobile app took less than five minutes.',
  },
  {
    id: 'rev-battaramulla',
    name: 'Ruwan Bandara',
    city: 'Battaramulla',
    role: 'Architect · Pelawatte',
    avatarUrl: '/src/assets/images/customer_avatar_three_1796372202367.jpg',
    modelName: 'EZVIZ H90 Dual-Lens',
    quote:
      'Minimal matte-white hardware that disappears beneath our timber eaves while delivering sharp 360° perimeter coverage. Easily the cleanest smart security upgrade we have installed.',
  },
];

export const INTERACTIVE_FEATURES: readonly InteractiveFeatureTab[] = [
  {
    id: 'video-clarity',
    label: 'Video Clarity',
    title: 'True 4K & 2K+ Optical Precision',
    keySpec: '4K Ultra-HD Optics',
    secondarySpec: 'F1.6 Large-Aperture Glass Lens · H.265',
    description:
      'Capture license plates, facial details, and perimeter movement with crisp high-dynamic-range imaging while H.265 compression cuts storage usage in half.',
    cameraImageUrl: '/src/assets/images/official/h8c-pro-4k.png',
    productId: 'h8c-pro-8mp',
    preferredHandles: ['h8c-pro-8mp', 'ezviz-h8c-pro-4k', 'h8c-pro-5mp', 'h8c-pro-3mp'],
    matchKeywords: ['h8c pro 8mp', 'h8c pro 4k', 'h8c pro 5mp', 'h8c pro 3mp', 'h8c pro'],
    fallbackCategory: 'outdoor-ptz',
    ctaLabel: 'Explore 4K Cameras',
  },
  {
    id: 'night-vision',
    label: 'Night Vision',
    title: 'Full-Color Clarity After Midnight',
    keySpec: '30m Color Night Vision',
    secondarySpec: 'Smart Dual-Spotlight & Starlight Sensor',
    description:
      'Built-in warm spotlights and sensitive low-light optics switch automatically from stealth infrared to vivid full-color recording the moment motion is detected.',
    cameraImageUrl: '/src/assets/images/official/h80x-dual.png',
    productId: 'h80x',
    preferredHandles: ['h80x', 'ezviz-h80x-dual', 'h3c-2mp-color'],
    matchKeywords: ['h80x', 'h3c 5mp color', 'h3c 2mp color', 'color night'],
    fallbackCategory: 'dual-bullet',
    ctaLabel: 'Explore Night Vision Series',
  },
  {
    id: 'weatherproof',
    label: 'Weatherproof',
    title: 'Built for Tropical Monsoons & Heat',
    keySpec: 'IP67 Rated',
    secondarySpec: 'Sealed Outdoor Housing · -30°C to 50°C',
    description:
      'Precision-gasketed enclosures resist driving rain, coastal humidity, and dust storms across Colombo, Kandy, and Galle without fogging or corrosion.',
    cameraImageUrl: '/src/assets/images/official/h90-dual.png',
    productId: 'h90-5mp-5mp',
    preferredHandles: ['h90-5mp-5mp', 'h904mp-4mp', 'h90f-3k', 'h8c-pro-3mp'],
    matchKeywords: ['h90 5mp', 'h90 4mp', 'h90f', 'h90', 'h8c pro 3mp', 'h8c pro'],
    fallbackCategory: 'outdoor-ptz',
    ctaLabel: 'Explore Outdoor PTZ',
  },
  {
    id: 'smart-connectivity',
    label: 'Smart Connectivity',
    title: 'Instant Mobile Alerts & Dual Storage',
    keySpec: 'Wi-Fi 6 & 4G Ready',
    secondarySpec: 'Up to 512GB MicroSD · EZVIZ CloudPlay · Alexa & Google',
    description:
      'Stream live feeds from anywhere with ultra-low latency, speak through crisp two-way audio, and pair effortlessly with Google Assistant, Alexa, or standalone 4G SIM cards.',
    cameraImageUrl: '/src/assets/images/official/eb5-4k.png',
    productId: 'eb5-4k-black',
    preferredHandles: [
      'eb5-4k-black',
      'hb8c-sp-6mp-4g-wifi',
      'hb8c-sp-4mp-4g-wifi',
      'h9c-5mp-5mp-4g-wifi',
      'h8c5mp-4g-wifi',
    ],
    matchKeywords: [
      'eb5 4k',
      'eb5',
      'hb8c sp 6mp',
      'hb8c sp 4mp',
      'h9c 5mp 5mp 4g',
      'h8c 5mp 4g',
    ],
    fallbackCategory: 'solar-battery',
    ctaLabel: 'Explore Smart Wi-Fi & 4G',
  },
];
