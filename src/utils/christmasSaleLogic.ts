import { Product } from '../data/products';
import { CHRISTMAS_SALE_CONFIG, ENABLE_CHRISTMAS_SALE } from '../config/seasonal';
import { calculateSavingsPercent } from './pdpLogic';

export interface ChristmasCountdownState {
  isActive: boolean;
  isExpired: boolean;
  totalRemainingMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  daysPadded: string;
  hoursPadded: string;
  minutesPadded: string;
  secondsPadded: string;
}

export interface ProductChristmasDealInfo {
  isDiscounted: boolean;
  salePrice: number;
  originalPrice?: number;
  savingsAmount: number;
  savingsPercent: number | null;
  badgeLabel: string;
}

function padTwo(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

/**
 * Returns the Christmas Sale deadline: December 25th at 23:59:59 Sri Lanka Time (UTC+05:30)
 * for the given reference year.
 */
export function getChristmasSaleTargetDate(now: Date = new Date()): Date {
  const year = now.getUTCFullYear();
  return new Date(`${year}-12-25T23:59:59+05:30`);
}

/**
 * Computes remaining days, hours, minutes, and seconds until December 25th 23:59:59 (+05:30).
 */
export function computeChristmasCountdown(
  now: Date = new Date(),
  saleEnabled: boolean = ENABLE_CHRISTMAS_SALE
): ChristmasCountdownState {
  const target = getChristmasSaleTargetDate(now);
  const diffMs = target.getTime() - now.getTime();

  if (!saleEnabled || !Number.isFinite(diffMs) || diffMs <= 0) {
    return {
      isActive: false,
      isExpired: true,
      totalRemainingMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      daysPadded: '00',
      hoursPadded: '00',
      minutesPadded: '00',
      secondsPadded: '00',
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isActive: true,
    isExpired: false,
    totalRemainingMs: diffMs,
    days,
    hours,
    minutes,
    seconds,
    daysPadded: padTwo(days),
    hoursPadded: padTwo(hours),
    minutesPadded: padTwo(minutes),
    secondsPadded: padTwo(seconds),
  };
}

/**
 * Resolves live discount status, sale price, original compare-at price, and LKR savings
 * for any Shopify product (checking both base product pricing and in-stock variants).
 */
export function resolveProductChristmasDeal(
  product: Pick<Product, 'basePrice' | 'compareAtPrice' | 'variants'>
): ProductChristmasDealInfo {
  const basePrice =
    Number.isFinite(product.basePrice) && product.basePrice > 0
      ? product.basePrice
      : 0;
  const baseCompare =
    product.compareAtPrice && product.compareAtPrice > basePrice && basePrice > 0
      ? product.compareAtPrice
      : undefined;

  let bestPrice = basePrice;
  let bestCompare = baseCompare;
  let bestPct = calculateSavingsPercent(basePrice, baseCompare) ?? 0;

  // Check if any available variant carries a valid discount when base product compareAtPrice isn't higher
  for (const variant of product.variants ?? []) {
    if (variant.availableForSale === false) continue;
    const vPrice =
      typeof variant.price === 'number' && variant.price > 0
        ? variant.price
        : basePrice + (variant.priceDelta ?? 0);
    const vCompare = variant.compareAtPrice;
    if (vPrice > 0 && vCompare && vCompare > vPrice) {
      const vPct = calculateSavingsPercent(vPrice, vCompare) ?? 0;
      if (!bestCompare || vPct > bestPct) {
        bestPrice = vPrice;
        bestCompare = vCompare;
        bestPct = vPct;
      }
    }
  }

  const isDiscounted = Boolean(
    bestPrice > 0 && bestCompare && bestCompare > bestPrice
  );
  const savingsAmount = isDiscounted
    ? Math.max(0, Math.round(bestCompare! - bestPrice))
    : 0;
  const savingsPercent = isDiscounted
    ? calculateSavingsPercent(bestPrice, bestCompare)
    : null;

  return {
    isDiscounted,
    salePrice: bestPrice,
    originalPrice: isDiscounted ? bestCompare : undefined,
    savingsAmount,
    savingsPercent,
    badgeLabel: CHRISTMAS_SALE_CONFIG.dealBadgeLabel,
  };
}
