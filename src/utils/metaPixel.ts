export const META_PIXEL_ID = '1644851066651351';
export const OFFICIAL_FACEBOOK_URL = 'https://www.facebook.com/ezvizwifi.lk';

export type MetaPixelCommand = 'init' | 'track' | 'trackCustom';

export interface MetaPixelContentEntry {
  id: string;
  quantity: number;
  item_price: number;
}

export interface MetaViewContentPayload {
  content_ids: string[];
  content_name: string;
  content_type: 'product';
  content_category?: string;
  value: number;
  currency: string;
}

export interface MetaAddToCartPayload {
  content_ids: string[];
  content_name: string;
  content_type: 'product';
  contents: MetaPixelContentEntry[];
  value: number;
  currency: string;
}

export interface MetaInitiateCheckoutPayload {
  content_ids: string[];
  content_type: 'product';
  contents: MetaPixelContentEntry[];
  num_items: number;
  value: number;
  currency: string;
}

type FbqFunction = (
  command: MetaPixelCommand,
  eventNameOrId: string,
  params?: Record<string, unknown>
) => void;

declare global {
  interface Window {
    fbq?: FbqFunction;
    _fbq?: FbqFunction;
  }
}

function normalizeCurrency(currency?: string): string {
  const cleaned = currency?.trim().toUpperCase();
  return cleaned && /^[A-Z]{3}$/.test(cleaned) ? cleaned : 'LKR';
}

function normalizePrice(amount: number): number {
  if (!Number.isFinite(amount) || amount < 0) return 0;
  return Math.round(amount * 100) / 100;
}

export function buildViewContentPayload(params: {
  id: string;
  name: string;
  category?: string;
  price: number;
  currency?: string;
}): MetaViewContentPayload {
  const payload: MetaViewContentPayload = {
    content_ids: [params.id.trim() || 'unknown'],
    content_name: params.name.trim() || 'EZVIZ Product',
    content_type: 'product',
    value: normalizePrice(params.price),
    currency: normalizeCurrency(params.currency),
  };
  if (params.category?.trim()) {
    payload.content_category = params.category.trim();
  }
  return payload;
}

export function buildAddToCartPayload(params: {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
  currency?: string;
}): MetaAddToCartPayload {
  const qty = Math.max(1, Math.round(params.quantity));
  const unitPrice = normalizePrice(params.unitPrice);
  const contentId = params.id.trim() || 'unknown';
  return {
    content_ids: [contentId],
    content_name: params.name.trim() || 'EZVIZ Product',
    content_type: 'product',
    contents: [
      {
        id: contentId,
        quantity: qty,
        item_price: unitPrice,
      },
    ],
    value: normalizePrice(unitPrice * qty),
    currency: normalizeCurrency(params.currency),
  };
}

export function buildInitiateCheckoutPayload(params: {
  items: ReadonlyArray<{
    id: string;
    quantity: number;
    unitPrice: number;
  }>;
  currency?: string;
}): MetaInitiateCheckoutPayload {
  const contents: MetaPixelContentEntry[] = [];
  const contentIds: string[] = [];
  let numItems = 0;
  let totalValue = 0;

  for (const item of params.items) {
    const qty = Math.max(1, Math.round(item.quantity));
    const unitPrice = normalizePrice(item.unitPrice);
    const contentId = item.id.trim() || 'unknown';
    contentIds.push(contentId);
    contents.push({
      id: contentId,
      quantity: qty,
      item_price: unitPrice,
    });
    numItems += qty;
    totalValue += unitPrice * qty;
  }

  return {
    content_ids: contentIds,
    content_type: 'product',
    contents,
    num_items: numItems,
    value: normalizePrice(totalValue),
    currency: normalizeCurrency(params.currency),
  };
}

function safeFbqTrack(
  eventName: 'PageView' | 'ViewContent' | 'AddToCart' | 'InitiateCheckout',
  payload?: Record<string, unknown>
): boolean {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') {
    return false;
  }
  try {
    if (payload) {
      window.fbq('track', eventName, payload);
    } else {
      window.fbq('track', eventName);
    }
    return true;
  } catch {
    return false;
  }
}

export function trackMetaPageView(): boolean {
  return safeFbqTrack('PageView');
}

export function trackMetaViewContent(params: {
  id: string;
  name: string;
  category?: string;
  price: number;
  currency?: string;
}): boolean {
  const payload = buildViewContentPayload(params);
  return safeFbqTrack('ViewContent', payload as unknown as Record<string, unknown>);
}

export function trackMetaAddToCart(params: {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
  currency?: string;
}): boolean {
  const payload = buildAddToCartPayload(params);
  return safeFbqTrack('AddToCart', payload as unknown as Record<string, unknown>);
}

export function trackMetaInitiateCheckout(params: {
  items: ReadonlyArray<{
    id: string;
    quantity: number;
    unitPrice: number;
  }>;
  currency?: string;
}): boolean {
  if (params.items.length === 0) return false;
  const payload = buildInitiateCheckoutPayload(params);
  return safeFbqTrack(
    'InitiateCheckout',
    payload as unknown as Record<string, unknown>
  );
}
