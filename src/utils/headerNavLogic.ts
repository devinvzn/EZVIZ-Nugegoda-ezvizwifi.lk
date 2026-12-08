import { Product, ProductCategory } from '../data/products';

export interface HeaderCategoryItem {
  id: string;
  label: string;
  category: 'all' | ProductCategory;
  shortNote: string;
}

export const HEADER_CATEGORY_ITEMS: readonly HeaderCategoryItem[] = [
  {
    id: 'all',
    label: 'All Products',
    category: 'all',
    shortNote: 'Full EZVIZ Sri Lanka lineup',
  },
  {
    id: 'outdoor',
    label: 'Outdoor Cameras',
    category: 'outdoor-ptz',
    shortNote: 'Weatherproof pan, tilt & bullet',
  },
  {
    id: 'indoor',
    label: 'Indoor Cameras',
    category: 'indoor',
    shortNote: 'Smart home & baby monitors',
  },
  {
    id: 'dual-lens',
    label: 'Dual-Lens',
    category: 'dual-bullet',
    shortNote: 'Wide + telephoto AI tracking',
  },
  {
    id: 'battery-4g',
    label: 'Battery & 4G',
    category: 'solar-battery',
    shortNote: 'Wire-free solar & SIM cameras',
  },
  {
    id: 'smart-entry',
    label: 'Smart Entry',
    category: 'smart-locks',
    shortNote: 'Smart locks & video doorphones',
  },
  {
    id: 'smart-cleaning',
    label: 'Smart Cleaning',
    category: 'smart-cleaning',
    shortNote: 'Robot vacuums & wet-dry cleaners',
  },
  {
    id: 'smart-home',
    label: 'Smart Home',
    category: 'smart-home',
    shortNote: 'Plugs, hubs & portable power',
  },
  {
    id: 'sensors',
    label: 'Sensors',
    category: 'sensors',
    shortNote: 'Motion, door & leak detectors',
  },
  {
    id: 'memory-cards',
    label: 'Memory Cards',
    category: 'memory-cards',
    shortNote: 'Kingston & Lexar microSD cards',
  },
  {
    id: 'nvr-accessories',
    label: 'NVR & Accessories',
    category: 'nvr-storage',
    shortNote: 'NVRs, solar panels & mounts',
  },
] as const;

export interface HeaderSearchResult {
  product: Product;
  score: number;
}

/**
 * Live-searches Shopify catalog products by title, model number/SKU, handle,
 * productType, tags, and collections. Ranks exact/prefix model matches and
 * in-stock products highest. When query is empty, returns up to 4 curated
 * in-stock suggestions.
 */
export function searchHeaderProducts(
  products: readonly Product[],
  rawQuery: string,
  maxResults = 8
): Product[] {
  const limit = Math.max(1, maxResults);
  const query = rawQuery.trim().toLowerCase();

  if (!query) {
    return [...products]
      .filter((p) => p.inStock && p.basePrice > 0)
      .sort((a, b) => {
        const aHasImg = a.image ? 1 : 0;
        const bHasImg = b.image ? 1 : 0;
        if (aHasImg !== bHasImg) return bHasImg - aHasImg;
        const aDeal = a.compareAtPrice && a.compareAtPrice > a.basePrice ? 1 : 0;
        const bDeal = b.compareAtPrice && b.compareAtPrice > b.basePrice ? 1 : 0;
        if (aDeal !== bDeal) return bDeal - aDeal;
        return a.featuredRank - b.featuredRank;
      })
      .slice(0, Math.min(4, limit));
  }

  const tokens = query.split(/\s+/).filter(Boolean);
  const scored: HeaderSearchResult[] = [];

  for (const product of products) {
    const title = product.name.toLowerCase();
    const sku = product.sku.toLowerCase();
    const handle = (product.shopifyHandle ?? '').toLowerCase();
    const collections = (product.shopifyCollections ?? [])
      .map((c) => `${c.handle} ${c.title}`)
      .join(' ')
      .toLowerCase();
    const haystack = [
      title,
      sku,
      handle,
      product.categoryLabel.toLowerCase(),
      product.shortSpec.toLowerCase(),
      (product.shopifyProductType ?? '').toLowerCase(),
      ...(product.shopifyTags ?? []).map((t) => t.toLowerCase()),
      collections,
    ].join(' ');

    const matchesAllTokens = tokens.every((tok) => haystack.includes(tok));
    if (!matchesAllTokens) continue;

    let score = 0;
    if (title === query || sku === query) score += 120;
    else if (title.startsWith(query) || sku.startsWith(query)) score += 90;
    else if (title.includes(query)) score += 70;
    else if (sku.includes(query) || handle.includes(query)) score += 60;
    else score += 30;

    if (product.inStock && product.basePrice > 0) score += 15;
    if (product.image) score += 5;

    scored.push({ product, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.product.featuredRank - b.product.featuredRank;
  });

  return scored.slice(0, limit).map((item) => item.product);
}
