import { Product } from '../data/products';
import {
  isAccessoryProduct,
  isNvrProduct,
  isProximityCardProduct,
  isSensorOrGatewayProduct,
  isSmartCleaningProduct,
  isSmartLockProduct,
  ProductDetailProfile,
} from '../data/productDetailProfile';
import {
  formatCleanProductSummary,
  inferEzvizCategory,
  isSafeImageUrl,
  ShopifyProductDetailData,
  ShopifyProductDetailMedia,
  truncateProductSummary,
} from '../shopify/shopifyUtils';
import { buildProductImageAltText } from './seoLogic';

export { formatCleanProductSummary, truncateProductSummary };

export type SafeHtmlBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] };

export interface PdpSpecRow {
  label: string;
  value: string;
}

export interface PdpResolvedVariant {
  id: string;
  label: string;
  price: number;
  compareAtPrice?: number;
  availableForSale: boolean;
  note?: string;
  shopifyVariantId?: string;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&deg;/gi, '°')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&bull;/gi, '•')
    .replace(/&#(\d+);/g, (_match, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code >= 32 && code <= 126
        ? String.fromCharCode(code)
        : '';
    });
}

function stripTagsToPlainText(fragment: string): string {
  const withoutTags = fragment
    .replace(/<\/?(?:p|br|div|li|ul|ol|h[1-6]|tr|td|th|blockquote)\b[^>]*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, ' ');
  return decodeHtmlEntities(withoutTags)
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/([A-Za-z]{2,})\.(?!(?:lk|com|net|org|io|co|gov|edu)\b)(?=[A-Za-z])/gi, '$1. ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Safely parses Shopify `descriptionHtml` into structured blocks for React text rendering.
 * Never uses `innerHTML` or `dangerouslySetInnerHTML`, stripping scripts/styles/iframes completely.
 */
export function parseSafeHtmlBlocks(rawHtml: string | undefined | null): SafeHtmlBlock[] {
  if (!rawHtml || typeof rawHtml !== 'string') return [];

  // Strip dangerous executable or embedded blocks entirely before tokenizing
  const cleaned = rawHtml
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object\b[^>]*>[\s\S]*?<\/object>/gi, '')
    .replace(/<embed\b[^>]*>/gi, '')
    .trim();

  if (!cleaned) return [];

  const blocks: SafeHtmlBlock[] = [];
  const blockRegex =
    /<(h[1-6]|p|ul|ol|div|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi;

  let match: RegExpExecArray | null = blockRegex.exec(cleaned);
  while (match !== null) {
    const tag = match[1].toLowerCase();
    const inner = match[2];

    if (tag.startsWith('h')) {
      const text = stripTagsToPlainText(inner);
      if (text) blocks.push({ type: 'heading', text });
    } else if (tag === 'ul' || tag === 'ol') {
      const items: string[] = [];
      const liRegex = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
      let liMatch: RegExpExecArray | null = liRegex.exec(inner);
      while (liMatch !== null) {
        const itemText = stripTagsToPlainText(liMatch[1]);
        if (itemText) items.push(itemText);
        liMatch = liRegex.exec(inner);
      }
      if (items.length > 0) {
        blocks.push({ type: 'list', items });
      }
    } else {
      const text = stripTagsToPlainText(inner);
      if (text) blocks.push({ type: 'paragraph', text });
    }
    match = blockRegex.exec(cleaned);
  }

  // Fallback if Shopify descriptionHtml was plain text or unwrapped markup
  if (blocks.length === 0) {
    const plain = stripTagsToPlainText(cleaned);
    if (plain) {
      blocks.push({ type: 'paragraph', text: plain });
    }
  }

  return blocks.slice(0, 24);
}

export function calculateSavingsPercent(
  price: number,
  compareAtPrice?: number
): number | null {
  if (!compareAtPrice || price <= 0 || compareAtPrice <= price) {
    return null;
  }
  const pct = Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
  return pct >= 1 && pct <= 95 ? pct : null;
}

export function getProductHandle(product: Pick<Product, 'id' | 'shopifyHandle'>): string {
  return (product.shopifyHandle || product.id).trim().toLowerCase();
}

/**
 * Deterministically resolves the product slug/handle to fetch immediately on PDP mount,
 * prioritizing the URL route handle so direct navigation fetches without waiting on catalog load.
 */
export function resolveProductDetailHandle(
  routeHandle?: string | null,
  product?: Pick<Product, 'id' | 'shopifyHandle'> | null
): string {
  const normalizedRoute = (routeHandle ?? '').trim().toLowerCase();
  if (normalizedRoute) {
    return normalizedRoute;
  }
  return product ? getProductHandle(product) : '';
}

/**
 * Resolves the warranty badge label dynamically from Shopify tags, description,
 * or product specs (e.g. "2 Years Warranty" -> "2-Year EZVIZ Warranty"),
 * defaulting to "2-Year EZVIZ Warranty".
 */
export function resolveProductWarrantyLabel(
  product: Pick<Product, 'shopifyTags' | 'description' | 'tagline' | 'specs' | 'warranty'>
): string {
  const tagsAndCopy = [
    ...(product.shopifyTags ?? []),
    product.description ?? '',
    product.tagline ?? '',
    ...(product.specs ?? []).map((s) => `${s.label} ${s.value}`),
  ].join(' ');

  if (/\blifetime\s*warranty\b/i.test(tagsAndCopy)) {
    return 'Lifetime Warranty';
  }
  const yearMatch = tagsAndCopy.match(
    /\b(1|2|3|5|one|two|three|five)[\s-]*years?\s*(?:ezviz\s*|official\s*|local\s*|manufacturer\s*)?warranty\b/i
  );
  if (yearMatch) {
    const raw = yearMatch[1].toLowerCase();
    const numMap: Record<string, string> = {
      one: '1',
      two: '2',
      three: '3',
      five: '5',
    };
    const years = numMap[raw] ?? raw;
    return `${years}-Year EZVIZ Warranty`;
  }
  const monthMatch = tagsAndCopy.match(
    /\b(3|6|12)[\s-]*months?\s*(?:ezviz\s*|official\s*|local\s*)?warranty\b/i
  );
  if (monthMatch) {
    return `${monthMatch[1]}-Month EZVIZ Warranty`;
  }

  return '2-Year EZVIZ Warranty';
}

export function findProductByHandleOrId(
  products: readonly Product[],
  handleOrId: string | null | undefined
): Product | undefined {
  if (!handleOrId || !handleOrId.trim()) return undefined;
  const target = handleOrId.trim().toLowerCase();
  const normalizedTarget = target.replace(/^shopify-/, '');

  return (
    products.find((p) => p.id.toLowerCase() === target) ??
    products.find((p) => p.shopifyHandle?.toLowerCase() === target) ??
    products.find((p) => p.shopifyHandle?.toLowerCase() === normalizedTarget) ??
    products.find((p) => p.id.toLowerCase() === `shopify-${normalizedTarget}`) ??
    products.find((p) => p.sku.toLowerCase() === target)
  );
}

export function buildProductFromShopifyDetail(
  detail: ShopifyProductDetailData,
  fallback?: Product
): Product {
  const resolvedTags =
    detail.tags && detail.tags.length > 0
      ? detail.tags
      : fallback?.shopifyTags ?? [];
  const resolvedCollections =
    detail.collections && detail.collections.length > 0
      ? detail.collections
      : fallback?.shopifyCollections ?? [];

  const { category, categoryLabel } = inferEzvizCategory(
    detail.productType,
    resolvedTags,
    detail.title
  );

  const variantPrices = detail.variants
    .map((v) => v.price)
    .filter((p) => p > 0);
  const basePrice =
    variantPrices.length > 0
      ? Math.min(...variantPrices)
      : fallback?.basePrice ?? 0;

  const firstCompare = detail.variants
    .map((v) => v.compareAtPrice ?? 0)
    .find((p) => p > basePrice);

  const defaultVariantTitle = detail.variants[0]?.title;
  const imageList = detail.media
    .filter((m) => m.kind === 'image' && isSafeImageUrl(m.url))
    .map((m, idx) => ({
      url: m.url,
      alt: buildProductImageAltText({
        title: detail.title,
        variant: defaultVariantTitle,
        category: fallback?.category ?? category,
        categoryLabel: fallback?.categoryLabel ?? categoryLabel,
        shortSpec: detail.productType || fallback?.shortSpec,
        viewIndex: idx,
      }),
    }));

  const primaryImage = imageList[0]?.url || fallback?.image || '';
  const primarySku =
    detail.variants[0]?.sku ||
    fallback?.sku ||
    `SHOP-${detail.handle.toUpperCase().slice(0, 18)}`;

  const cleanDesc =
    formatCleanProductSummary(detail.descriptionHtml, detail.description) ||
    formatCleanProductSummary(null, fallback?.description) ||
    detail.title;

  return {
    id: fallback?.id || `shopify-${detail.handle}`,
    sku: primarySku,
    name: detail.title,
    vendor: detail.vendor,
    currencyCode: fallback?.currencyCode || 'LKR',
    category: fallback?.category ?? category,
    categoryLabel: fallback?.categoryLabel ?? categoryLabel,
    shortSpec: detail.productType || fallback?.shortSpec || 'EZVIZ Smart Security',
    tagline: truncateProductSummary(cleanDesc, 120),
    description: cleanDesc,
    basePrice,
    compareAtPrice: firstCompare ?? fallback?.compareAtPrice,
    image: primaryImage,
    images: imageList.length > 0 ? imageList : fallback?.images,
    inStock: Boolean(detail.availableForSale),
    warranty: resolveProductWarrantyLabel({
      shopifyTags: resolvedTags,
      description: cleanDesc,
      tagline: cleanDesc,
      specs: fallback?.specs ?? [],
      warranty: fallback?.warranty ?? '2-Year EZVIZ Warranty',
    }),
    featuredRank: fallback?.featuredRank ?? 1,
    installationEligible:
      category !== 'nvr-storage' && category !== 'memory-cards',
    variants:
      detail.variants.length > 0
        ? detail.variants.map((v) => ({
            id: v.id,
            label: v.title,
            priceDelta: Math.max(0, v.price - basePrice),
            price: v.price,
            compareAtPrice: v.compareAtPrice,
            availableForSale: Boolean(v.availableForSale && v.price > 0),
            note: v.availableForSale ? 'In stock on Shopify' : 'Currently out of stock',
            shopifyVariantId: v.shopifyVariantId,
          }))
        : fallback?.variants ?? [],
    specs: fallback?.specs ?? [
      { label: 'SKU', value: primarySku },
      { label: 'Category', value: categoryLabel },
      {
        label: 'Availability',
        value: detail.availableForSale ? 'In Stock' : 'Out of Stock',
      },
    ],
    shopifyProductId: detail.id,
    shopifyHandle: detail.handle,
    shopifyProductType: detail.productType || fallback?.shopifyProductType,
    shopifyTags: resolvedTags.length > 0 ? resolvedTags : fallback?.shopifyTags,
    shopifyCollections:
      resolvedCollections.length > 0
        ? resolvedCollections
        : fallback?.shopifyCollections,
    shopifySynced: true,
    createdAt: fallback?.createdAt,
  };
}

export function buildPdpMediaGallery(
  product: Product,
  profile: ProductDetailProfile,
  liveDetail?: ShopifyProductDetailData | null,
  selectedVariantLabel?: string | null
): ShopifyProductDetailMedia[] {
  const result: ShopifyProductDetailMedia[] = [];
  const seenUrls = new Set<string>();

  const pushUnique = (item: ShopifyProductDetailMedia) => {
    if (!item.url || seenUrls.has(item.url)) return;
    seenUrls.add(item.url);
    const viewIndex = result.length;
    const descriptiveAlt = buildProductImageAltText({
      title: product.name,
      variant: selectedVariantLabel,
      category: product.category,
      categoryLabel: product.categoryLabel,
      shortSpec: product.shortSpec,
      viewIndex,
    });
    result.push({
      ...item,
      alt: descriptiveAlt,
    });
  };

  if (liveDetail && liveDetail.media.length > 0) {
    for (const m of liveDetail.media) {
      if (m.kind === 'image' && !isSafeImageUrl(m.url)) continue;
      pushUnique(m);
    }
  }

  if (result.length === 0 && product.images && product.images.length > 0) {
    for (let i = 0; i < product.images.length; i += 1) {
      const img = product.images[i];
      if (!isSafeImageUrl(img.url)) continue;
      pushUnique({
        id: `shopify-img-${i}`,
        kind: 'image',
        url: img.url,
        alt: img.alt || product.name,
      });
    }
  }

  if (result.length === 0) {
    if (isSafeImageUrl(product.image)) {
      pushUnique({
        id: 'primary-hardware',
        kind: 'image',
        url: product.image,
        alt: product.name,
      });
    }
    if (!product.shopifySynced) {
      for (const img of profile.galleryImages) {
        if (!isSafeImageUrl(img.src)) continue;
        pushUnique({
          id: img.id,
          kind: 'image',
          url: img.src,
          alt: img.alt || product.name,
        });
      }
    }
  }

  return result;
}

export function buildPdpVariants(
  product: Product,
  liveDetail?: ShopifyProductDetailData | null
): PdpResolvedVariant[] {
  if (liveDetail && liveDetail.variants.length > 0) {
    return liveDetail.variants.map((v) => ({
      id: v.id,
      label: v.title,
      price: v.price,
      compareAtPrice: v.compareAtPrice,
      availableForSale: v.availableForSale && v.price > 0,
      note: v.availableForSale ? 'Ready to ship' : 'Currently out of stock',
      shopifyVariantId: v.shopifyVariantId,
    }));
  }

  return product.variants.map((v) => {
    const unitPrice =
      typeof v.price === 'number' && v.price > 0
        ? v.price
        : product.basePrice > 0
        ? product.basePrice + v.priceDelta
        : 0;
    const compare =
      v.compareAtPrice && v.compareAtPrice > unitPrice
        ? v.compareAtPrice
        : product.compareAtPrice && product.compareAtPrice > product.basePrice
        ? product.compareAtPrice + v.priceDelta
        : undefined;
    const available =
      typeof v.availableForSale === 'boolean'
        ? v.availableForSale && unitPrice > 0
        : Boolean(product.inStock && unitPrice > 0);
    return {
      id: v.id,
      label: v.label,
      price: unitPrice,
      compareAtPrice: compare,
      availableForSale: available,
      note: v.note,
      shopifyVariantId: v.shopifyVariantId,
    };
  });
}

function findSpecValue(
  rows: ReadonlyArray<{ label: string; value: string }>,
  patterns: RegExp[],
  fallback: string
): string {
  for (const pattern of patterns) {
    const hit = rows.find((r) => pattern.test(r.label));
    if (hit && hit.value.trim()) {
      return hit.value.trim();
    }
  }
  return fallback;
}

/**
 * Builds a clean two-column luxury technical specification table covering the
 * core EZVIZ security specs: Resolution, Night Vision, Weatherproof Rating,
 * Pan/Tilt Angle, Storage, Audio, and Connectivity.
 */
export function buildPdpSpecTable(
  product: Product,
  profile: ProductDetailProfile
): PdpSpecRow[] {
  const isNonCamera =
    product.category === 'memory-cards' ||
    isProximityCardProduct(product) ||
    isAccessoryProduct(product) ||
    isSensorOrGatewayProduct(product) ||
    isSmartCleaningProduct(product) ||
    isSmartLockProduct(product) ||
    isNvrProduct(product);

  if (isNonCamera) {
    const seen = new Set<string>();
    const rows: PdpSpecRow[] = [];
    for (const row of profile.specGroups.flatMap((g) => g.rows)) {
      const key = row.label.trim().toLowerCase();
      if (!key || !row.value.trim() || seen.has(key)) continue;
      seen.add(key);
      rows.push({ label: row.label.trim(), value: row.value.trim() });
    }
    if (rows.length > 0) {
      return rows;
    }
  }

  const flatRows: Array<{ label: string; value: string }> = [
    ...product.specs,
    ...profile.specGroups.flatMap((g) => g.rows),
  ];

  const weatherHighlight = profile.techHighlights.find((h) => h.key === 'weather');
  const voiceHighlight = profile.techHighlights.find((h) => h.key === 'voice');

  const resolution = findSpecValue(
    flatRows,
    [/resolution|image sensor|video/i],
    `${profile.resolutionBadge} (${profile.resolutionDetail})`
  );

  const nightVision = findSpecValue(
    flatRows,
    [/night vision|ir|spotlight/i],
    profile.nightVision.supportsColorNight
      ? `Smart Color Night (${profile.nightVision.colorRange}) · IR (${profile.nightVision.irRange})`
      : `Infrared Night Vision (${profile.nightVision.irRange})`
  );

  const weatherproof = findSpecValue(
    flatRows,
    [/weather|ingress|ip6|protection/i],
    weatherHighlight
      ? `${weatherHighlight.metric} — ${weatherHighlight.title}`
      : product.category === 'indoor'
      ? 'Indoor Climate Sealed'
      : 'IP65 / IP67 Weatherproof Enclosure'
  );

  const panTilt = findSpecValue(
    flatRows,
    [/pan|tilt|ptz|angle|coverage|field of view/i],
    `${profile.coverage.horizontalAngle} Horizontal · ${profile.coverage.verticalAngle} Vertical`
  );

  const storage = findSpecValue(
    flatRows,
    [/storage|microsd|sd card|cloud/i],
    `${profile.storageOptions.localCapacity} Local microSD + EZVIZ CloudPlay`
  );

  const audio = findSpecValue(
    flatRows,
    [/audio|microphone|speaker|two-way|talk/i],
    voiceHighlight
      ? `${voiceHighlight.metric} — Two-Way Talk & Built-In Siren`
      : 'Full-Duplex Two-Way Audio (Mic & Speaker)'
  );

  const connectivity = findSpecValue(
    flatRows,
    [/wi-?fi|network|4g|poe|connectivity|ethernet|bluetooth/i],
    product.category === 'poe-4g'
      ? '4G LTE SIM / PoE Ethernet Network'
      : '2.4 GHz Wi-Fi (IEEE802.11b/g/n) & EZVIZ App'
  );

  return [
    { label: 'Resolution', value: resolution },
    { label: 'Night Vision', value: nightVision },
    { label: 'Weatherproof Rating', value: weatherproof },
    { label: 'Pan / Tilt Angle', value: panTilt },
    { label: 'Storage', value: storage },
    { label: 'Audio', value: audio },
    { label: 'Connectivity', value: connectivity },
    { label: 'Model SKU', value: product.sku },
  ];
}

export function getRelatedCameras(
  current: Product,
  allProducts: readonly Product[],
  liveRelated?: readonly Product[]
): Product[] {
  const picked: Product[] = [];
  const seen = new Set<string>([current.id, getProductHandle(current)]);

  const tryPush = (candidate: Product) => {
    if (picked.length >= 3) return;
    const handle = getProductHandle(candidate);
    if (seen.has(candidate.id) || seen.has(handle)) return;
    seen.add(candidate.id);
    seen.add(handle);
    picked.push(candidate);
  };

  if (liveRelated && liveRelated.length > 0) {
    for (const item of liveRelated) {
      tryPush(item);
    }
  }

  // Same-category in-stock models first
  for (const item of allProducts) {
    if (item.category === current.category && item.inStock && item.basePrice > 0) {
      tryPush(item);
    }
  }

  // Fallback to best-selling in-stock cameras across catalog
  for (const item of allProducts) {
    if (item.inStock && item.basePrice > 0) {
      tryPush(item);
    }
  }

  return picked.slice(0, 3);
}
