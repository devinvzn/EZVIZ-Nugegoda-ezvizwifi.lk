export interface AdvantageSlideItem {
  id: string;
  productId: string;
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
  ctaLabel: string;
}

export interface NewsletterValidationResult {
  valid: boolean;
  normalizedEmail: string;
  error?: string;
}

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
    productId: 'ezviz-h8c-pro-4k',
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
    productId: 'ezviz-h90-dual-2k',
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
    productId: 'ezviz-eb5-4k',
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
    productId: 'ezviz-h8-pro-3k',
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
    productId: 'ezviz-h8c-pro-4k',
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
    productId: 'ezviz-h80x-dual',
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
    productId: 'ezviz-h90-dual-2k',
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
    productId: 'ezviz-eb5-4k',
    ctaLabel: 'Explore Smart Wi-Fi & 4G',
  },
];
