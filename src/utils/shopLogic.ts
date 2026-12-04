import { Product, ProductCategory } from '../data/products';

export type ShopFilterCategory =
  | 'all'
  | 'outdoor'
  | 'indoor'
  | 'dual-lens'
  | 'battery-4g';

export type ShopSortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export interface ShopFilterTab {
  id: ShopFilterCategory;
  label: string;
}

export const SHOP_FILTER_TABS: readonly ShopFilterTab[] = [
  { id: 'all', label: 'All Cameras' },
  { id: 'outdoor', label: 'Outdoor' },
  { id: 'indoor', label: 'Indoor' },
  { id: 'dual-lens', label: 'Dual-Lens' },
  { id: 'battery-4g', label: 'Battery & 4G' },
] as const;

export const SHOP_PAGE_SIZE = 12;

export function formatShopRs(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `Rs. ${safe.toLocaleString('en-LK')}`;
}

export function mapProductCategoryToShopFilter(
  category: 'all' | ProductCategory
): ShopFilterCategory {
  switch (category) {
    case 'outdoor-ptz':
      return 'outdoor';
    case 'indoor':
      return 'indoor';
    case 'dual-bullet':
      return 'dual-lens';
    case 'solar-battery':
    case 'poe-4g':
      return 'battery-4g';
    default:
      return 'all';
  }
}

export function mapShopFilterToProductCategory(
  filter: ShopFilterCategory
): 'all' | ProductCategory {
  switch (filter) {
    case 'outdoor':
      return 'outdoor-ptz';
    case 'indoor':
      return 'indoor';
    case 'dual-lens':
      return 'dual-bullet';
    case 'battery-4g':
      return 'solar-battery';
    default:
      return 'all';
  }
}

export function matchesShopCategory(
  product: Product,
  filter: ShopFilterCategory
): boolean {
  if (filter === 'all') return true;
  const text = `${product.name} ${product.categoryLabel} ${product.shortSpec}`.toLowerCase();

  switch (filter) {
    case 'outdoor':
      return (
        product.category === 'outdoor-ptz' ||
        product.category === 'dual-bullet' ||
        /\boutdoor\b|weatherproof|ip6[567]|bullet|ptz/.test(text)
      );
    case 'indoor':
      return (
        product.category === 'indoor' ||
        /\bindoor\b|cube|baby|home dome|h6c|c6n|ty1|h1c/.test(text)
      );
    case 'dual-lens':
      return (
        product.category === 'dual-bullet' ||
        /dual[\s-]?lens|triple[\s-]?lens|h9c|h90|h7c|h80x|hb9/.test(text)
      );
    case 'battery-4g':
      return (
        product.category === 'solar-battery' ||
        product.category === 'poe-4g' ||
        /\b4g\b|solar|battery|wire[\s-]?free|sim|lte|poe/.test(text)
      );
    default:
      return true;
  }
}

export function isProductAvailable(product: Product): boolean {
  return Boolean(product.inStock && product.basePrice > 0);
}

export function getShopCategoryTag(product: Product): string {
  const text = `${product.name} ${product.shortSpec}`.toLowerCase();
  if (/dual[\s-]?lens|triple[\s-]?lens|h9c|h90|h7c|h80x/.test(text)) {
    return product.category === 'indoor' || /\bindoor\b/.test(text)
      ? 'DUAL-LENS INDOOR'
      : 'DUAL-LENS OUTDOOR';
  }
  switch (product.category) {
    case 'outdoor-ptz':
      return 'OUTDOOR PAN & TILT';
    case 'dual-bullet':
      return 'DUAL-LENS & BULLET';
    case 'poe-4g':
      return '4G & POE SECURITY';
    case 'indoor':
      return 'INDOOR SMART WI-FI';
    case 'solar-battery':
      return 'BATTERY & SOLAR';
    case 'smart-locks':
      return 'SMART ACCESS LOCK';
    case 'doorbell':
      return 'VIDEO DOORPHONE';
    case 'nvr-storage':
      return 'STORAGE & NVR';
    default:
      return product.categoryLabel.toUpperCase();
  }
}

export function extractQuickSpecs(product: Product): string[] {
  const chips: string[] = [];
  const rawParts = product.shortSpec
    .split(/[·|•,/]/)
    .map((part) => part.trim())
    .filter((part) => part.length >= 2 && part.length <= 24);

  for (const part of rawParts) {
    if (chips.length >= 3) break;
    if (!chips.some((c) => c.toLowerCase() === part.toLowerCase())) {
      chips.push(part);
    }
  }

  // Enrich if fewer than 2 quick specs were parsed
  if (chips.length < 2) {
    const combined = `${product.tagline} ${product.description}`.toLowerCase();
    const fallbacks: Array<[RegExp, string]> = [
      [/360°|pan\s*&?\s*tilt|ptz/, '360° View'],
      [/color night|night vision/, 'Color Night Vision'],
      [/4k|8mp/, '4K Ultra-HD'],
      [/2k\+|3k|5mp|3mp/, '2K+ Clarity'],
      [/ai\s+human|person|vehicle/, 'AI Detection'],
      [/ip67|ip66|weatherproof/, 'Weatherproof'],
      [/solar|battery/, 'Wire-Free Solar'],
      [/4g|sim/, '4G LTE'],
    ];
    for (const [pattern, label] of fallbacks) {
      if (chips.length >= 3) break;
      if (
        pattern.test(combined) &&
        !chips.some((c) => c.toLowerCase() === label.toLowerCase())
      ) {
        chips.push(label);
      }
    }
  }

  return chips.slice(0, 3);
}

export function filterAndSortShopProducts(
  products: readonly Product[],
  options: {
    filter: ShopFilterCategory;
    query: string;
    sort: ShopSortOption;
  }
): Product[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (!matchesShopCategory(product, options.filter)) {
      return false;
    }
    if (!normalizedQuery) return true;
    const haystack = [
      product.name,
      product.sku,
      product.categoryLabel,
      product.shortSpec,
      product.tagline,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const sorted = [...filtered];
  if (options.sort === 'price-asc') {
    sorted.sort((a, b) => {
      const aPrice = a.basePrice > 0 ? a.basePrice : Number.MAX_SAFE_INTEGER;
      const bPrice = b.basePrice > 0 ? b.basePrice : Number.MAX_SAFE_INTEGER;
      return aPrice - bPrice;
    });
  } else if (options.sort === 'price-desc') {
    sorted.sort((a, b) => b.basePrice - a.basePrice);
  } else if (options.sort === 'newest') {
    sorted.sort((a, b) => {
      const aTime = a.createdAt ? Date.parse(a.createdAt) : 0;
      const bTime = b.createdAt ? Date.parse(b.createdAt) : 0;
      if (aTime !== bTime) {
        return bTime - aTime;
      }
      // Fallback: newer model generations / later catalog entries first
      return b.featuredRank - a.featuredRank;
    });
  } else {
    // Featured: keep best-sellers & in-stock priority cleanly ordered by featuredRank
    sorted.sort((a, b) => a.featuredRank - b.featuredRank);
  }

  return sorted;
}

export function paginateShopProducts<T>(
  items: readonly T[],
  visibleCount: number
): {
  visible: T[];
  hasMore: boolean;
  remainingCount: number;
} {
  const safeCount = Math.max(0, visibleCount);
  const visible = items.slice(0, safeCount);
  const remainingCount = Math.max(0, items.length - visible.length);
  return {
    visible,
    hasMore: remainingCount > 0,
    remainingCount,
  };
}
