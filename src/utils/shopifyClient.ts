import { Product } from '../data/products';
import {
  ShopifyCheckoutRequest,
  ShopifyCheckoutResponse,
  ShopifyProductByHandleResponse,
  ShopifyStoreStatus,
} from '../shopify/shopifyUtils';

export interface ShopifyCatalogResponse extends ShopifyStoreStatus {
  products: Product[];
}

export async function fetchShopifyStatus(): Promise<ShopifyStoreStatus> {
  try {
    const res = await fetch('/api/shopify/status', {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return { configured: false, connected: false };
    }
    return (await res.json()) as ShopifyStoreStatus;
  } catch {
    return { configured: false, connected: false };
  }
}

export async function fetchShopifyProducts(): Promise<ShopifyCatalogResponse> {
  try {
    const res = await fetch('/api/shopify/products', {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return { configured: false, connected: false, products: [] };
    }
    return (await res.json()) as ShopifyCatalogResponse;
  } catch {
    return { configured: false, connected: false, products: [] };
  }
}

export async function fetchShopifyProductByHandle(
  handle: string
): Promise<ShopifyProductByHandleResponse> {
  const cleaned = handle.trim().toLowerCase();
  if (!cleaned) {
    return { configured: false, connected: false, found: false };
  }
  try {
    const res = await fetch(
      `/api/shopify/products/${encodeURIComponent(cleaned)}`,
      {
        headers: { Accept: 'application/json' },
      }
    );
    if (!res.ok) {
      return { configured: false, connected: false, found: false };
    }
    return (await res.json()) as ShopifyProductByHandleResponse;
  } catch {
    return { configured: false, connected: false, found: false };
  }
}

export async function createShopifyCheckout(
  payload: ShopifyCheckoutRequest
): Promise<ShopifyCheckoutResponse> {
  try {
    const res = await fetch('/api/shopify/checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    return (await res.json()) as ShopifyCheckoutResponse;
  } catch {
    return {
      ok: false,
      code: 'SHOPIFY_API_ERROR',
      message: 'Network error while connecting to Shopify Checkout.',
    };
  }
}
