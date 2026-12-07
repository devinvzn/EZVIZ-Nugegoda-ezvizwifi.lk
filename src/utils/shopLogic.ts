import { Product, ProductCategory } from '../data/products';

export type ShopFilterCategory =
  | 'all'
  | 'outdoor'
  | 'indoor'
  | 'dual-lens'
  | 'battery-4g'
  | 'smart-entry'
  | 'smart-cleaning'
  | 'smart-home'
  | 'sensors'
  | 'nvr-accessories';

export type ShopSortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export interface ShopFilterTab {
  id: ShopFilterCategory;
  label: string;
}

export const SHOP_FILTER_TABS: readonly ShopFilterTab[] = [
  { id: 'all', label: 'All Products' },
  { id: 'outdoor', label: 'Outdoor' },
  { id: 'indoor', label: 'Indoor' },
  { id: 'dual-lens', label: 'Dual-Lens' },
  { id: 'battery-4g', label: 'Battery & 4G' },
  { id: 'smart-entry', label: 'Smart Entry' },
  { id: 'smart-cleaning', label: 'Smart Cleaning' },
  { id: 'smart-home', label: 'Smart Home' },
  { id: 'sensors', label: 'Sensors' },
  { id: 'nvr-accessories', label: 'NVR & Accessories' },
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
    case 'smart-locks':
    case 'doorbell':
      return 'smart-entry';
    case 'smart-cleaning':
      return 'smart-cleaning';
    case 'smart-home':
      return 'smart-home';
    case 'sensors':
      return 'sensors';
    case 'nvr-storage':
      return 'nvr-accessories';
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
    case 'smart-entry':
      return 'smart-locks';
    case 'smart-cleaning':
      return 'smart-cleaning';
    case 'smart-home':
      return 'smart-home';
    case 'sensors':
      return 'sensors';
    case 'nvr-accessories':
      return 'nvr-storage';
    default:
      return 'all';
  }
}

function buildProductFilterMetadata(product: Product): {
  shopifyMeta: string;
  titleAndMeta: string;
  fullText: string;
} {
  const collectionTokens = (product.shopifyCollections ?? []).flatMap((c) => [
    c.handle,
    c.title,
  ]);
  const shopifyParts = [
    product.shopifyProductType ?? '',
    ...(product.shopifyTags ?? []),
    ...collectionTokens,
  ];
  const shopifyMeta = shopifyParts.join(' ').toLowerCase();
  const titleAndMeta = [
    product.name,
    product.categoryLabel,
    product.shortSpec,
    shopifyMeta,
  ]
    .join(' ')
    .toLowerCase();
  const fullText = `${titleAndMeta} ${product.tagline} ${product.description}`.toLowerCase();
  return { shopifyMeta, titleAndMeta, fullText };
}

export function matchesShopCategory(
  product: Product,
  filter: ShopFilterCategory
): boolean {
  if (filter === 'all') return true;
  const { shopifyMeta, titleAndMeta, fullText } =
    buildProductFilterMetadata(product);

  const isNonCameraProduct =
    product.category === 'smart-cleaning' ||
    product.category === 'smart-home' ||
    product.category === 'sensors' ||
    product.category === 'smart-locks' ||
    product.category === 'doorbell' ||
    product.category === 'nvr-storage';

  switch (filter) {
    case 'outdoor':
      if (/\boutdoor\b|outdoor[\s-]?camera|outdoor[\s-]?ptz|exterior/.test(shopifyMeta)) {
        return true;
      }
      if (isNonCameraProduct) return false;
      return (
        product.category === 'outdoor-ptz' ||
        product.category === 'dual-bullet' ||
        /\boutdoor\b|weatherproof|ip6[567]|bullet|\bptz\b|\bh8c\b|\bh8\b|\bc8c\b|\bc8w\b|\bc8pf\b|\bh3c\b|\bh3\b|\bc3n\b|\bc3tn\b|\bc3w\b|\bc3x\b|\bh4\b|\bh9c\b|\bh90\b|\bh80x\b|\beb3\b|\beb5\b|\beb8\b|\bhb8\b|\bhb9\b|\bcb3\b|\bcb5\b|\bcb8\b|\bbc1\b|\bel3\b/.test(
          titleAndMeta
        )
      );

    case 'indoor':
      if (/\bindoor\b|indoor[\s-]?camera|baby[\s-]?monitor/.test(shopifyMeta)) {
        return true;
      }
      if (isNonCameraProduct) return false;
      return (
        product.category === 'indoor' ||
        /\bindoor\b|\bcube\b|baby[\s-]?monitor|home[\s-]?dome|\bh6c\b|\bh6\b|\bh7c\b|\bc6n\b|\bc6w\b|\bc6\b|\bty1\b|\bty2\b|\bc1c\b|\bh1c\b|\bc2c\b|\bcb1\b|\bcb2\b|\bbc2\b|\bbm1\b|\be6\b|\bs10\b/.test(
          titleAndMeta
        )
      );

    case 'dual-lens':
      if (/dual[\s-]?lens|triple[\s-]?lens|dual[\s-]?cam|multi[\s-]?lens/.test(shopifyMeta)) {
        return true;
      }
      return /dual[\s-]?lens|triple[\s-]?lens|dual[\s-]?cam|multi[\s-]?lens|\bh9c\b|\bh90\b|\bh7c\b|\bh80x\b|\bhb9\b|\bhb90\b|\bc3x\b/.test(
        titleAndMeta
      );

    case 'battery-4g':
      if (/battery|solar[\s-]?camera|wire[\s-]?free|\b4g\b|\blte\b|\bsim\b/.test(shopifyMeta)) {
        return !/solar[\s-]?panel|memory|sd[\s-]?card|\bnvr\b/.test(
          `${product.name} ${product.shopifyProductType ?? ''}`.toLowerCase()
        );
      }
      if (product.category === 'nvr-storage') return false;
      return (
        product.category === 'solar-battery' ||
        product.category === 'poe-4g' ||
        /\b4g\b|\blte\b|wire[\s-]?free|battery[\s-]?(?:camera|powered)|solar[\s-]?(?:camera|kit)|\beb3\b|\beb5\b|\beb8\b|\bhb8\b|\bhb9\b|\bhb90\b|\bcb1\b|\bcb2\b|\bcb3\b|\bcb5\b|\bcb8\b|\bbc1\b|\bbc2\b/.test(
          titleAndMeta
        )
      );

    case 'smart-entry':
      if (
        /smart[\s-]?entry|smart[\s-]?lock|doorbell|doorphone|intercom|peephole|access[\s-]?control|door[\s-]?viewer/.test(
          shopifyMeta
        )
      ) {
        return true;
      }
      return (
        product.category === 'smart-locks' ||
        product.category === 'doorbell' ||
        /smart[\s-]?entry|smart[\s-]?lock|\block\b|deadbolt|doorbell|doorphone|intercom|peephole|\bdl0\d\b|\bdl5\d\b|\bl2s\b|\by3000\b|\bhp4\b|\bhp5\b|\bhp7\b|\bcp4\b|\bcp5\b|\bcp7\b|\bdp2\b|\bdb1\b|\bdb2\b|\bep3x\b|\bep7\b|\bvp7\b/.test(
          titleAndMeta
        )
      );

    case 'smart-cleaning':
      if (
        /smart[\s-]?clean|cleaning|vacuum|robot[\s-]?vacuum|wet[\s-]?dry|mop|scrubber|floor[\s-]?clean/.test(
          shopifyMeta
        )
      ) {
        return true;
      }
      return (
        product.category === 'smart-cleaning' ||
        /smart[\s-]?clean|robot[\s-]?vacuum|wet[\s-]?dry|cordless[\s-]?vacuum|vacuum|mop\b|scrubber|\bre4\b|\bre5\b|\brs2\b|\brs20\b|\brc3\b|\brh1\b|\brh2\b/.test(
          fullText
        )
      );

    case 'smart-home':
      if (
        /smart[\s-]?home|smart[\s-]?plug|smart[\s-]?bulb|smart[\s-]?switch|smart[\s-]?light|air[\s-]?purifier|power[\s-]?station|home[\s-]?gateway|home[\s-]?screen|mesh|router/.test(
          shopifyMeta
        )
      ) {
        return true;
      }
      return (
        product.category === 'smart-home' ||
        /smart[\s-]?home|smart[\s-]?plug|smart[\s-]?bulb|smart[\s-]?switch|air[\s-]?purifier|portable[\s-]?power|power[\s-]?station|home[\s-]?gateway|home[\s-]?screen|\bt30\b|\bt31\b|\blb1\b|\bsd7\b|\ba3\b|\bps300\b|\bps600\b|\bps1300\b|\bw3r\b/.test(
          titleAndMeta
        )
      );

    case 'sensors':
      if (
        /\bsensor\b|\bsensors\b|alarm|pir\b|motion[\s-]?sensor|open[\s/-]?close|door[\s-]?sensor|water[\s-]?leak|smart[\s-]?button|smoke[\s-]?detector|siren/.test(
          shopifyMeta
        )
      ) {
        return true;
      }
      return (
        product.category === 'sensors' ||
        /\bsensor\b|\bsensors\b|alarm[\s-]?kit|\bpir\b|water[\s-]?leak|open[\s/-]?close|smart[\s-]?button|smoke[\s-]?detector|\bt1c\b|\bt2c\b|\bt3c\b|\bt4c\b|\bt6\b|\bt9c\b|\bt10c\b/.test(
          titleAndMeta
        )
      );

    case 'nvr-accessories':
      if (
        /\bnvr\b|accessor|storage|sd[\s-]?card|micro[\s-]?sd|memory|bracket|mount|solar[\s-]?panel|cable|adapter|junction[\s-]?box|hard[\s-]?drive|\bhdd\b|base[\s-]?station|chime/.test(
          shopifyMeta
        )
      ) {
        return true;
      }
      return (
        product.category === 'nvr-storage' ||
        /\bnvr\b|accessor|sd[\s-]?card|micro[\s-]?sd|memory|kingston|sandisk|storage|\bhdd\b|hard[\s-]?drive|\bx5s\b|\bx5c\b|\bx6-|\bcs-cm|bracket|mount|solar[\s-]?panel|junction[\s-]?box|power[\s-]?adapter|chime/.test(
          titleAndMeta
        )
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
      return 'SMART ENTRY';
    case 'doorbell':
      return 'SMART ENTRY';
    case 'smart-cleaning':
      return 'SMART CLEANING';
    case 'smart-home':
      return 'SMART HOME';
    case 'sensors':
      return 'SMART SENSORS';
    case 'nvr-storage':
      return 'NVR & ACCESSORIES';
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
    const collectionText = (product.shopifyCollections ?? [])
      .map((c) => `${c.handle} ${c.title}`)
      .join(' ');
    const haystack = [
      product.name,
      product.sku,
      product.categoryLabel,
      product.shortSpec,
      product.tagline,
      product.shopifyProductType ?? '',
      ...(product.shopifyTags ?? []),
      collectionText,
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
