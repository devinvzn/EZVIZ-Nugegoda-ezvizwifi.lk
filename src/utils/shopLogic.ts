import { Product, ProductCategory } from '../data/products';
import { resolveProductChristmasDeal } from './christmasSaleLogic';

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
  | 'memory-cards'
  | 'nvr-accessories';

export type ShopSortOption = 'price-asc' | 'price-desc' | 'featured' | 'newest';

export const DEFAULT_SHOP_SORT: ShopSortOption = 'price-asc';

export type ShopCategoryGroupId = Exclude<ShopFilterCategory, 'all'>;

export interface ShopFilterTab {
  id: ShopFilterCategory;
  label: string;
}

export interface ShopCategorySectionMeta {
  id: ShopCategoryGroupId;
  titlePrimary: string;
  titleAccent: string;
  fullTitle: string;
  description: string;
}

export interface ShopProductGroup {
  meta: ShopCategorySectionMeta;
  products: Product[];
  inStockCount: number;
  outOfStockCount: number;
}

export const SHOP_CATEGORY_SECTIONS: readonly ShopCategorySectionMeta[] = [
  {
    id: 'indoor',
    titlePrimary: 'Indoor',
    titleAccent: 'Cameras',
    fullTitle: 'Indoor Cameras',
    description:
      '360° pan & tilt home domes, compact Wi-Fi monitors, and crisp indoor security.',
  },
  {
    id: 'outdoor',
    titlePrimary: 'Outdoor',
    titleAccent: 'Cameras',
    fullTitle: 'Outdoor Cameras',
    description:
      'Weatherproof pan & tilt, fixed bullet, and color night-vision perimeter protection.',
  },
  {
    id: 'dual-lens',
    titlePrimary: 'Dual-Lens',
    titleAccent: 'Cameras',
    fullTitle: 'Dual-Lens Cameras',
    description:
      'Co-detecting dual-optics cameras combining wide overview and telephoto tracking.',
  },
  {
    id: 'battery-4g',
    titlePrimary: 'Battery & 4G',
    titleAccent: 'Cameras',
    fullTitle: 'Battery & 4G Cameras',
    description:
      'Wire-free rechargeable, solar-ready, and 4G LTE SIM security for any location.',
  },
  {
    id: 'smart-entry',
    titlePrimary: 'Smart',
    titleAccent: 'Entry',
    fullTitle: 'Smart Entry',
    description:
      'Fingerprint smart locks, Wi-Fi video doorphones, peepholes, and doorbells.',
  },
  {
    id: 'smart-cleaning',
    titlePrimary: 'Smart',
    titleAccent: 'Cleaning',
    fullTitle: 'Smart Cleaning',
    description:
      'Automated robot vacuums, mops, and wet-and-dry cordless floor cleaners.',
  },
  {
    id: 'smart-home',
    titlePrimary: 'Smart',
    titleAccent: 'Home',
    fullTitle: 'Smart Home',
    description:
      'Connected smart plugs, home control screens, gateways, and power stations.',
  },
  {
    id: 'sensors',
    titlePrimary: 'Smart',
    titleAccent: 'Sensors',
    fullTitle: 'Smart Sensors',
    description:
      'PIR motion detectors, open/close entry sensors, and water-leak alarms.',
  },
  {
    id: 'memory-cards',
    titlePrimary: 'Memory',
    titleAccent: 'Cards',
    fullTitle: 'Memory Cards',
    description:
      'Original Kingston and Lexar high-speed microSD cards built for 24/7 CCTV recording.',
  },
  {
    id: 'nvr-accessories',
    titlePrimary: 'NVR &',
    titleAccent: 'Accessories',
    fullTitle: 'NVR & Accessories',
    description:
      'Network video recorders, solar panels, brackets, mounts, and power kits.',
  },
] as const;

export const SHOP_FILTER_TABS: readonly ShopFilterTab[] = [
  { id: 'all', label: 'All Products' },
  { id: 'indoor', label: 'Indoor' },
  { id: 'outdoor', label: 'Outdoor' },
  { id: 'dual-lens', label: 'Dual-Lens' },
  { id: 'battery-4g', label: 'Battery & 4G' },
  { id: 'smart-entry', label: 'Smart Entry' },
  { id: 'smart-cleaning', label: 'Smart Cleaning' },
  { id: 'smart-home', label: 'Smart Home' },
  { id: 'sensors', label: 'Sensors' },
  { id: 'memory-cards', label: 'Memory Cards' },
  { id: 'nvr-accessories', label: 'NVR & Accessories' },
] as const;

export const SHOP_PAGE_SIZE = 12;
export const SHOP_GROUP_PREVIEW_LIMIT = 6;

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
    case 'memory-cards':
      return 'memory-cards';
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
    case 'memory-cards':
      return 'memory-cards';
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

const MEMORY_CARD_KEYWORD_PATTERN =
  /(memory[\s-]?cards?|micro[\s-]?sd(?:xc|hc)?|\bsd[\s-]?card\b|kingston|lexar|sandisk|canvas[\s-]?select|\b633x\b|high[\s-]?endurance)/i;

const NON_MEMORY_CARD_TITLE_GUARD =
  /\b(camera|ptz|bullet|doorbell|doorphone|intercom|lock|vacuum|nvr|x5s|x5c|x6-|sensor|gateway)\b/i;

/**
 * Detects Kingston, Lexar, SanDisk, and microSD/microSDXC memory cards by
 * Shopify collection ("Memory Cards"), product type, tags, or product title
 * without accidentally matching cameras that list microSD slot support.
 */
export function isMemoryCardProduct(product: Product): boolean {
  if (product.category === 'memory-cards') return true;

  const title = (product.name ?? '').trim();
  const vendor = (product.vendor ?? '').trim();
  const productType = (product.shopifyProductType ?? '').trim();
  const tags = (product.shopifyTags ?? []).join(' ');
  const collections = (product.shopifyCollections ?? [])
    .flatMap((c) => [c.handle, c.title])
    .join(' ');

  // Explicit Shopify collection or product type match ("Memory Cards")
  if (
    /memory[\s-]?cards?|micro[\s-]?sd/i.test(`${productType} ${collections}`)
  ) {
    return true;
  }

  // Title, vendor, or tag match guarded against camera/NVR hardware titles
  if (NON_MEMORY_CARD_TITLE_GUARD.test(title)) {
    return false;
  }

  return MEMORY_CARD_KEYWORD_PATTERN.test(`${title} ${vendor} ${tags}`);
}

export function matchesShopCategory(
  product: Product,
  filter: ShopFilterCategory
): boolean {
  if (filter === 'all') return true;
  const isMemoryCard = isMemoryCardProduct(product);
  if (filter === 'memory-cards') {
    return isMemoryCard;
  }
  // Never mix memory cards into Camera, Smart Entry/Home/Sensors, or NVR & Accessories categories
  if (isMemoryCard) {
    return false;
  }

  const { shopifyMeta, titleAndMeta, fullText } =
    buildProductFilterMetadata(product);

  const isNonCameraProduct =
    product.category === 'smart-cleaning' ||
    product.category === 'smart-home' ||
    product.category === 'sensors' ||
    product.category === 'smart-locks' ||
    product.category === 'doorbell' ||
    product.category === 'memory-cards' ||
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

    case 'dual-lens': {
      if (
        /dual[\s-]?lens|triple[\s-]?lens|dual[\s-]?cam|multi[\s-]?lens/.test(
          shopifyMeta
        )
      ) {
        return true;
      }
      // Exclude synthesized categoryLabel ("Dual-Lens & Bullet") so single-lens bullet cameras like H3c stay in Outdoor
      const dualLensSurface = `${product.name} ${product.shortSpec} ${shopifyMeta}`.toLowerCase();
      return /dual[\s-]?lens|triple[\s-]?lens|dual[\s-]?cam|multi[\s-]?lens|\bh9c\b|\bh90\b|\bh7c\b|\bh80x\b|\bhb9\b|\bhb90\b|\bc3x\b|\d+mp\s*\+\s*\d+mp/.test(
        dualLensSurface
      );
    }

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

export function getShopEffectivePrice(product: Product): number {
  const deal = resolveProductChristmasDeal(product);
  if (Number.isFinite(deal.salePrice) && deal.salePrice > 0) {
    return deal.salePrice;
  }
  if (Number.isFinite(product.basePrice) && product.basePrice > 0) {
    return product.basePrice;
  }
  return 0;
}

export function isProductAvailable(product: Product): boolean {
  if (!product.inStock) return false;
  if (getShopEffectivePrice(product) <= 0) return false;
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    const hasAvailableVariant = product.variants.some(
      (variant) => variant.availableForSale !== false
    );
    if (!hasAvailableVariant) return false;
  }
  return true;
}

export function getShopCategoryTag(product: Product): string {
  if (isMemoryCardProduct(product)) {
    return 'MEMORY CARDS';
  }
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
    case 'memory-cards':
      return 'MEMORY CARDS';
    case 'nvr-storage':
      return 'NVR & ACCESSORIES';
    default:
      return product.categoryLabel.toUpperCase();
  }
}

export function extractQuickSpecs(product: Product): string[] {
  const chips: string[] = [];

  if (isMemoryCardProduct(product)) {
    const surface = `${product.name} ${product.shortSpec} ${product.tagline} ${product.description}`;
    const capacityMatch = surface.match(/\b(32|64|128|256|512)\s*GB\b/i);
    if (capacityMatch) {
      chips.push(`${capacityMatch[1]}GB`);
    }
    const speedMatch = surface.match(/\b(\d{2,3})\s*MB\/s\b/i);
    if (speedMatch) {
      chips.push(`${speedMatch[1]}MB/s`);
    }
    const memoryPatterns: Array<[RegExp, string]> = [
      [/micro[\s-]?sdxc/i, 'microSDXC'],
      [/micro[\s-]?sdhc/i, 'microSDHC'],
      [/\b633x\b/i, '633x High-Speed'],
      [/canvas[\s-]?select/i, 'Canvas Select'],
      [/\bv30\b|\bu3\b/i, 'U3 · V30'],
      [/\ba1\b|\ba2\b/i, 'App Ready'],
      [/class\s*10|uhs[\s-]?i/i, 'Class 10 UHS-I'],
      [/micro[\s-]?sd|sd[\s-]?card/i, 'microSD'],
    ];
    for (const [pattern, label] of memoryPatterns) {
      if (chips.length >= 3) break;
      if (
        pattern.test(surface) &&
        !chips.some((c) => c.toLowerCase() === label.toLowerCase())
      ) {
        chips.push(label);
      }
    }
    if (chips.length < 2) {
      chips.push('24/7 CCTV Ready');
    }
    return chips.slice(0, 3);
  }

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
      [/\b4g\b|\bsim\b/, '4G LTE'],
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
  sorted.sort((a, b) => {
    // Always prioritize in-stock, available products ahead of out-of-stock items
    const aAvailable = isProductAvailable(a) ? 0 : 1;
    const bAvailable = isProductAvailable(b) ? 0 : 1;
    if (aAvailable !== bAvailable) {
      return aAvailable - bAvailable;
    }

    if (options.sort === 'price-asc') {
      const aPrice = getShopEffectivePrice(a) || Number.MAX_SAFE_INTEGER;
      const bPrice = getShopEffectivePrice(b) || Number.MAX_SAFE_INTEGER;
      if (aPrice !== bPrice) {
        return aPrice - bPrice;
      }
      return a.featuredRank - b.featuredRank;
    }

    if (options.sort === 'price-desc') {
      const aPrice = getShopEffectivePrice(a);
      const bPrice = getShopEffectivePrice(b);
      if (aPrice !== bPrice) {
        return bPrice - aPrice;
      }
      return a.featuredRank - b.featuredRank;
    }

    if (options.sort === 'newest') {
      const aTime = a.createdAt ? Date.parse(a.createdAt) : 0;
      const bTime = b.createdAt ? Date.parse(b.createdAt) : 0;
      if (aTime !== bTime) {
        return bTime - aTime;
      }
      return b.featuredRank - a.featuredRank;
    }

    // Featured: in-stock items ordered by Shopify best-selling / featured rank
    return a.featuredRank - b.featuredRank;
  });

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

export function getShopCategorySectionMeta(
  category: ShopCategoryGroupId
): ShopCategorySectionMeta {
  return (
    SHOP_CATEGORY_SECTIONS.find((section) => section.id === category) ??
    SHOP_CATEGORY_SECTIONS[0]
  );
}

/**
 * Assigns every product to exactly one primary Shop category section so grouped
 * catalog views have zero duplicate cards and zero dropped items.
 */
export function resolvePrimaryShopCategory(
  product: Product
): ShopCategoryGroupId {
  // 0. Dedicated Memory Cards category (Kingston, Lexar, microSD/microSDXC)
  if (isMemoryCardProduct(product)) {
    return 'memory-cards';
  }

  const nameAndType = `${product.name} ${product.shopifyProductType ?? ''} ${(
    product.shopifyCollections ?? []
  )
    .map((c) => `${c.handle} ${c.title}`)
    .join(' ')}`.toLowerCase();

  // 1. Explicit NVR and mounting accessories (matched strictly by hardware keywords)
  const isDedicatedNvrOrStorage =
    /\bnvr\b|\bhdd\b|hard[\s-]?drive|\bx5s\b|\bx5c\b|\bx6-|\bcs-cm|wall[\s-]?mount|ceiling[\s-]?mount|bracket|solar[\s-]?panel|junction[\s-]?box|power[\s-]?adapter/.test(
      nameAndType
    );
  if (isDedicatedNvrOrStorage && !matchesShopCategory(product, 'smart-entry')) {
    return 'nvr-accessories';
  }

  // 2. Specialized non-camera EZVIZ lines (checked before generic nvr-storage fallback so Smoke Sensor & Home Gateway land in Sensors / Smart Home)
  if (matchesShopCategory(product, 'smart-cleaning')) return 'smart-cleaning';
  if (
    /home[\s-]?gateway|\bgateway\b|smart[\s-]?plug|smart[\s-]?bulb|smart[\s-]?switch|air[\s-]?purifier|power[\s-]?station|home[\s-]?screen/.test(
      nameAndType
    )
  ) {
    return 'smart-home';
  }
  if (matchesShopCategory(product, 'sensors')) return 'sensors';
  if (matchesShopCategory(product, 'smart-entry')) return 'smart-entry';
  if (matchesShopCategory(product, 'smart-home')) return 'smart-home';

  // 3. Specialized camera groups (Dual-Lens & Battery/4G) before general Indoor/Outdoor
  if (matchesShopCategory(product, 'dual-lens')) return 'dual-lens';
  if (matchesShopCategory(product, 'battery-4g')) return 'battery-4g';

  // 4. Core Indoor & Outdoor camera lines
  if (matchesShopCategory(product, 'indoor')) return 'indoor';
  if (matchesShopCategory(product, 'outdoor')) return 'outdoor';

  // 5. Fallback for any remaining accessory or uncategorized item
  if (
    product.category === 'nvr-storage' ||
    matchesShopCategory(product, 'nvr-accessories')
  ) {
    return 'nvr-accessories';
  }
  const mapped = mapProductCategoryToShopFilter(product.category);
  return mapped === 'all' ? 'nvr-accessories' : mapped;
}

/**
 * Groups products sequentially by logical EZVIZ categories (starting with Indoor,
 * Outdoor, Dual-Lens, Battery & 4G, etc.), omitting empty groups and strictly
 * prioritizing in-stock items ahead of out-of-stock items inside every group.
 */
export function groupShopProductsByCategory(
  products: readonly Product[],
  options: {
    query: string;
    sort: ShopSortOption;
  }
): ShopProductGroup[] {
  const sortedMatches = filterAndSortShopProducts(products, {
    filter: 'all',
    query: options.query,
    sort: options.sort,
  });

  const buckets = new Map<ShopCategoryGroupId, Product[]>();
  for (const section of SHOP_CATEGORY_SECTIONS) {
    buckets.set(section.id, []);
  }

  for (const product of sortedMatches) {
    const groupId = resolvePrimaryShopCategory(product);
    buckets.get(groupId)?.push(product);
  }

  const groups: ShopProductGroup[] = [];
  for (const meta of SHOP_CATEGORY_SECTIONS) {
    const items = buckets.get(meta.id) ?? [];
    if (items.length === 0) continue;
    let inStockCount = 0;
    for (const item of items) {
      if (isProductAvailable(item)) {
        inStockCount += 1;
      }
    }
    groups.push({
      meta,
      products: items,
      inStockCount,
      outOfStockCount: items.length - inStockCount,
    });
  }

  return groups;
}

/**
 * Determines whether the Products / Category page should trigger a catalog fetch
 * on mount or route-category change without causing redundant loops.
 */
export function shouldTriggerCatalogFetchOnMount(params: {
  productCount: number;
  isLoading: boolean;
  hasAttemptedForRoute: boolean;
}): boolean {
  if (params.productCount > 0) return false;
  if (params.isLoading) return false;
  return !params.hasAttemptedForRoute;
}

