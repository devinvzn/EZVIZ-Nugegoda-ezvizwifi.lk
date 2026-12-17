import { Product } from '../data/products';
import { resolveProductChristmasDeal } from './christmasSaleLogic';
import { isAccessoryOrStorageProduct } from './landingLogic';

export interface HeroSlideAccent {
  id: 'cyan' | 'ice-blue' | 'teal' | 'indigo';
  topLeftGlow: string;
  topRightGlow: string;
  centerAura: string;
  connectorStart: string;
  connectorMid: string;
  ringBorder: string;
  ringGlow: string;
  progressFill: string;
  progressGlow: string;
  labelText: string;
}

export interface HeroCameraSlide {
  id: string;
  word: string;
  model: string;
  tagline: string;
  fallbackPrice: number;
  image: string;
  handle: string;
  matchKeywords: string[];
  hotspotPosition?: {
    desktopLeft: string;
    desktopTop: string;
    mobileLeft: string;
    mobileTop: string;
  };
  accent: HeroSlideAccent;
}

export interface ResolvedHeroSlide {
  slide: HeroCameraSlide;
  matchedProduct: Product | null;
  displayName: string;
  displayTagline: string;
  displayPrice: number;
  compareAtPrice?: number;
  savingsPercent: number | null;
  savingsAmount: number;
  isDiscounted: boolean;
  displayImage: string;
  targetHandle: string;
  isLiveShopifyPrice: boolean;
  inStock: boolean;
}

export const HERO_AUTOPLAY_INTERVAL_MS = 6000;

function normalizeToken(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Circularly steps a hero slide index forward or backward.
 */
export function stepHeroSlideIndex(
  current: number,
  delta: number,
  total: number
): number {
  if (total <= 0) return 0;
  const normalizedCurrent = ((Math.trunc(current) % total) + total) % total;
  return (((normalizedCurrent + Math.trunc(delta)) % total) + total) % total;
}

/**
 * Clamps elapsed timer progress into [0, 1] for the 6-second pill progress bar.
 */
export function computeHeroProgressRatio(
  elapsedMs: number,
  durationMs: number = HERO_AUTOPLAY_INTERVAL_MS
): number {
  if (durationMs <= 0 || !Number.isFinite(elapsedMs)) return 0;
  return Math.max(0, Math.min(1, elapsedMs / durationMs));
}

/**
 * Matches a curated hero camera slide against the live Shopify catalog so
 * LKR prices, stock availability, and PDP handles stay synchronized automatically.
 * Excludes memory cards, NVRs, and accessories so camera slides never redirect to storage items.
 */
export function findMatchingShopifyProductForSlide(
  slide: HeroCameraSlide,
  products: Product[]
): Product | null {
  if (!Array.isArray(products) || products.length === 0) {
    return null;
  }

  const cameraProducts = products.filter((p) => !isAccessoryOrStorageProduct(p));
  if (cameraProducts.length === 0) {
    return null;
  }

  const targetHandle = slide.handle.trim().toLowerCase();

  // 1. Exact Shopify handle or ID match
  const exactHandleMatch = cameraProducts.find(
    (p) =>
      p.shopifyHandle?.trim().toLowerCase() === targetHandle ||
      p.id.trim().toLowerCase() === targetHandle ||
      p.id.trim().toLowerCase() === `shopify-${targetHandle}`
  );
  if (exactHandleMatch) {
    return exactHandleMatch;
  }

  // 2. Ordered keyword match against product name / handle / SKU (preferring in-stock priced items)
  for (const rawKeyword of slide.matchKeywords) {
    const keyword = normalizeToken(rawKeyword);
    if (!keyword) continue;
    const tokens = keyword.split(' ').filter(Boolean);

    const candidates = cameraProducts.filter((product) => {
      const haystack = normalizeToken(
        `${product.name} ${product.shopifyHandle ?? ''} ${product.sku}`
      );
      return tokens.every((token) => haystack.includes(token));
    });

    if (candidates.length > 0) {
      return (
        candidates.find((p) => p.inStock && p.basePrice > 0) ??
        candidates.find((p) => p.basePrice > 0) ??
        candidates[0]
      );
    }
  }

  return null;
}

/**
 * Resolves a hero slide with optional live Shopify price, compare-at discount, handle, and stock status,
 * while preserving the crisp transparent studio PNG and curated editorial copy.
 */
export function resolveHeroSlide(
  slide: HeroCameraSlide,
  products: Product[]
): ResolvedHeroSlide {
  const matchedProduct = findMatchingShopifyProductForSlide(slide, products);
  const hasLivePrice = Boolean(matchedProduct && matchedProduct.basePrice > 0);
  const deal = matchedProduct
    ? resolveProductChristmasDeal(matchedProduct)
    : null;
  const targetHandle =
    matchedProduct?.shopifyHandle?.trim() ||
    matchedProduct?.id?.trim() ||
    slide.handle;

  return {
    slide,
    matchedProduct,
    displayName: slide.model,
    displayTagline: slide.tagline,
    displayPrice: hasLivePrice
      ? (deal?.salePrice || matchedProduct!.basePrice)
      : slide.fallbackPrice,
    compareAtPrice: deal?.isDiscounted ? deal.originalPrice : undefined,
    savingsPercent: deal?.isDiscounted ? deal.savingsPercent : null,
    savingsAmount: deal?.isDiscounted ? deal.savingsAmount : 0,
    isDiscounted: Boolean(deal?.isDiscounted),
    displayImage: slide.image,
    targetHandle,
    isLiveShopifyPrice: hasLivePrice,
    inStock: matchedProduct ? matchedProduct.inStock : true,
  };
}

export type HeroPriceDisplayState = 'loading' | 'live' | 'fallback';

/**
 * Determines whether the Hero price slot should show a live Shopify price,
 * a non-shifting shimmer placeholder while the catalog is still loading,
 * or the curated fallback price only after loading finishes with no match.
 */
export function getHeroPriceDisplayState(params: {
  isLoading: boolean;
  isLiveShopifyPrice: boolean;
}): HeroPriceDisplayState {
  if (params.isLiveShopifyPrice) {
    return 'live';
  }
  if (params.isLoading) {
    return 'loading';
  }
  return 'fallback';
}
