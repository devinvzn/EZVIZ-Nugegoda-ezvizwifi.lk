import { Product } from '../data/products';
import { calculateKokoInstallment, formatKokoInstallmentRs } from './paymentLogic';
import { calculateSavingsPercent } from './pdpLogic';

export interface FeaturedOfferItem {
  product: Product;
  price: number;
  compareAtPrice?: number;
  savingsPercent: number | null;
  savingsAmount: number;
  kokoInstallmentLkr: number;
  kokoInstallmentFormatted: string;
  isDiscounted: boolean;
  titleParts: {
    primary: string;
    secondary: string | null;
  };
  excerpt: string;
}

const MAX_FEATURED_OFFERS = 3;

const FLAGSHIP_MODEL_PATTERNS: ReadonlyArray<RegExp> = [
  /\bh8c\s*pro\b/i,
  /\bh80x\b/i,
  /\bh90\b/i,
  /\bh9c\b/i,
  /\bh8c\b/i,
  /\bc8w\b/i,
  /\beb8\b/i,
  /\bh6c\s*pro\b/i,
];

function resolveBestProductPricing(product: Product): {
  price: number;
  compareAtPrice?: number;
  available: boolean;
} {
  const inStockVariants = (product.variants ?? []).filter(
    (v) => v.availableForSale !== false && (v.price ?? product.basePrice) > 0
  );

  // Check if any in-stock variant carries a stronger valid discount
  let bestVariantOffer:
    | { price: number; compareAtPrice: number; pct: number }
    | null = null;

  for (const variant of inStockVariants) {
    const vPrice = variant.price ?? product.basePrice + variant.priceDelta;
    const vCompare = variant.compareAtPrice;
    if (vPrice > 0 && vCompare && vCompare > vPrice) {
      const pct = calculateSavingsPercent(vPrice, vCompare) ?? 0;
      if (!bestVariantOffer || pct > bestVariantOffer.pct) {
        bestVariantOffer = { price: vPrice, compareAtPrice: vCompare, pct };
      }
    }
  }

  const baseAvailable = Boolean(product.inStock && product.basePrice > 0);
  if (bestVariantOffer && product.inStock) {
    return {
      price: bestVariantOffer.price,
      compareAtPrice: bestVariantOffer.compareAtPrice,
      available: true,
    };
  }

  const productCompare =
    product.compareAtPrice && product.compareAtPrice > product.basePrice
      ? product.compareAtPrice
      : undefined;

  return {
    price: product.basePrice,
    compareAtPrice: productCompare,
    available: baseAvailable,
  };
}

/**
 * Splits a product title into a crisp two-tone editorial serif pair
 * (white primary segment + muted slate secondary segment).
 */
export function splitOfferTitle(rawTitle: string): {
  primary: string;
  secondary: string | null;
} {
  const cleaned = rawTitle.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return { primary: 'EZVIZ Security', secondary: null };
  }

  // Split cleanly on an explicit separator like " – ", " - ", " | ", or ":"
  const sepMatch = cleaned.match(/^(.+?)\s*(?:[–—|:]|\s-\s)\s*(.+)$/);
  if (sepMatch && sepMatch[1].length >= 4 && sepMatch[2].length >= 2) {
    return {
      primary: sepMatch[1].trim(),
      secondary: sepMatch[2].trim(),
    };
  }

  const words = cleaned.split(' ');
  if (words.length <= 2) {
    return { primary: cleaned, secondary: null };
  }

  // Keep brand + model code on the crisp white first line, descriptive suffix on the muted second line
  const splitIndex =
    words.length <= 4 ? Math.ceil(words.length / 2) : Math.min(3, Math.ceil(words.length * 0.45));

  const primary = words.slice(0, splitIndex).join(' ');
  const secondary = words.slice(splitIndex).join(' ');
  return {
    primary,
    secondary: secondary || null,
  };
}

/**
 * Produces a concise 1–2 line plain-text excerpt with no HTML artifacts or COD references.
 */
export function formatOfferExcerpt(product: Product, maxChars = 132): string {
  const rawCandidate =
    product.tagline?.trim() ||
    product.description?.trim() ||
    `${product.shortSpec} with genuine 2-year local EZVIZ Sri Lanka warranty.`;

  const sanitized = rawCandidate
    .replace(/<[^>]*>/g, ' ')
    .replace(/\b(?:islandwide\s+)?(?:cash\s+on\s+delivery|cod)\b/gi, 'islandwide delivery')
    .replace(/\s+/g, ' ')
    .trim();

  if (sanitized.length <= maxChars) {
    return sanitized;
  }

  const slice = sanitized.slice(0, maxChars - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = (lastSpace > 48 ? slice.slice(0, lastSpace) : slice).replace(
    /[.,;:\-–—]+$/,
    ''
  );
  return `${trimmed}…`;
}

function buildOfferItem(
  product: Product,
  price: number,
  compareAtPrice?: number
): FeaturedOfferItem {
  const validCompare =
    compareAtPrice && compareAtPrice > price ? compareAtPrice : undefined;
  const savingsPercent = calculateSavingsPercent(price, validCompare);
  const savingsAmount = validCompare ? Math.max(0, Math.round(validCompare - price)) : 0;
  const kokoInstallmentLkr = calculateKokoInstallment(price);

  return {
    product,
    price,
    compareAtPrice: validCompare,
    savingsPercent,
    savingsAmount,
    kokoInstallmentLkr,
    kokoInstallmentFormatted: formatKokoInstallmentRs(price),
    isDiscounted: Boolean(validCompare && savingsPercent && savingsPercent > 0),
    titleParts: splitOfferTitle(product.name),
    excerpt: formatOfferExcerpt(product),
  };
}

function getFlagshipPriorityScore(product: Product): number {
  const haystack = `${product.name} ${product.sku} ${product.shortSpec}`;
  for (let i = 0; i < FLAGSHIP_MODEL_PATTERNS.length; i += 1) {
    if (FLAGSHIP_MODEL_PATTERNS[i].test(haystack)) {
      return 100 - i * 10;
    }
  }
  const hasRealImage = Boolean(product.image && product.image.trim().length > 0);
  const isCamera =
    product.category === 'outdoor-ptz' ||
    product.category === 'dual-bullet' ||
    product.category === 'indoor' ||
    product.category === 'solar-battery' ||
    product.category === 'poe-4g';
  return (isCamera ? 20 : 0) + (hasRealImage ? 10 : 0) + (product.isBestSeller ? 5 : 0);
}

/**
 * Dynamically selects up to 3 in-stock discounted Shopify products sorted by highest
 * discount percentage (`compareAtPrice > price`). Falls back to a flagship in-stock
 * camera (e.g. H8c Pro or H80x) when no in-stock products carry a compare-at discount.
 */
export function selectFeaturedOffers(
  products: readonly Product[],
  maxOffers = MAX_FEATURED_OFFERS
): FeaturedOfferItem[] {
  const cap = Math.max(1, maxOffers);
  const discounted: FeaturedOfferItem[] = [];
  const inStockPool: Array<{ product: Product; price: number }> = [];

  for (const product of products) {
    const pricing = resolveBestProductPricing(product);
    if (!pricing.available || pricing.price <= 0) continue;

    inStockPool.push({ product, price: pricing.price });

    if (pricing.compareAtPrice && pricing.compareAtPrice > pricing.price) {
      const offer = buildOfferItem(product, pricing.price, pricing.compareAtPrice);
      if (offer.isDiscounted) {
        discounted.push(offer);
      }
    }
  }

  if (discounted.length > 0) {
    discounted.sort((a, b) => {
      const pctDiff = (b.savingsPercent ?? 0) - (a.savingsPercent ?? 0);
      if (pctDiff !== 0) return pctDiff;
      const amtDiff = b.savingsAmount - a.savingsAmount;
      if (amtDiff !== 0) return amtDiff;
      const aHasImg = a.product.image ? 1 : 0;
      const bHasImg = b.product.image ? 1 : 0;
      if (aHasImg !== bHasImg) return bHasImg - aHasImg;
      return a.product.featuredRank - b.product.featuredRank;
    });
    return discounted.slice(0, cap);
  }

  // Fallback: pick flagship in-stock camera (H8c Pro, H80x, H90, etc.)
  if (inStockPool.length === 0) return [];

  const rankedFallbacks = [...inStockPool].sort((a, b) => {
    const scoreDiff =
      getFlagshipPriorityScore(b.product) - getFlagshipPriorityScore(a.product);
    if (scoreDiff !== 0) return scoreDiff;
    const aHasImg = a.product.image ? 1 : 0;
    const bHasImg = b.product.image ? 1 : 0;
    if (aHasImg !== bHasImg) return bHasImg - aHasImg;
    return a.product.featuredRank - b.product.featuredRank;
  });

  const flagship = rankedFallbacks[0];
  return [buildOfferItem(flagship.product, flagship.price, undefined)];
}

export function stepOfferIndex(
  currentIndex: number,
  totalOffers: number,
  delta = 1
): number {
  if (totalOffers <= 1) return 0;
  return ((currentIndex + delta) % totalOffers + totalOffers) % totalOffers;
}
