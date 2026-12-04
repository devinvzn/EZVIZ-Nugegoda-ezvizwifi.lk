import { Product } from '../data/products';
import {
  ShopifyCartApiResponse,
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

export async function fetchShopifyCart(
  cartId: string
): Promise<ShopifyCartApiResponse> {
  try {
    const res = await fetch(
      `/api/shopify/cart?cartId=${encodeURIComponent(cartId)}`,
      {
        headers: { Accept: 'application/json' },
      }
    );
    return (await res.json()) as ShopifyCartApiResponse;
  } catch {
    return {
      ok: false,
      configured: false,
      connected: false,
      message: 'Network error while loading Shopify cart.',
    };
  }
}

export async function createShopifyCart(
  lines: Array<{ merchandiseId: string; quantity: number }>
): Promise<ShopifyCartApiResponse> {
  try {
    const res = await fetch('/api/shopify/cart/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ lines }),
    });
    return (await res.json()) as ShopifyCartApiResponse;
  } catch {
    return {
      ok: false,
      configured: false,
      connected: false,
      message: 'Network error while creating Shopify cart.',
    };
  }
}

export async function addShopifyCartLines(
  cartId: string,
  lines: Array<{ merchandiseId: string; quantity: number }>
): Promise<ShopifyCartApiResponse> {
  try {
    const res = await fetch('/api/shopify/cart/lines/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ cartId, lines }),
    });
    return (await res.json()) as ShopifyCartApiResponse;
  } catch {
    return {
      ok: false,
      configured: false,
      connected: false,
      message: 'Network error while adding item to Shopify cart.',
    };
  }
}

export async function updateShopifyCartLines(
  cartId: string,
  lines: Array<{ id: string; quantity: number }>
): Promise<ShopifyCartApiResponse> {
  try {
    const res = await fetch('/api/shopify/cart/lines/update', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ cartId, lines }),
    });
    return (await res.json()) as ShopifyCartApiResponse;
  } catch {
    return {
      ok: false,
      configured: false,
      connected: false,
      message: 'Network error while updating Shopify cart quantity.',
    };
  }
}

export async function removeShopifyCartLines(
  cartId: string,
  lineIds: string[]
): Promise<ShopifyCartApiResponse> {
  try {
    const res = await fetch('/api/shopify/cart/lines/remove', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ cartId, lineIds }),
    });
    return (await res.json()) as ShopifyCartApiResponse;
  } catch {
    return {
      ok: false,
      configured: false,
      connected: false,
      message: 'Network error while removing item from Shopify cart.',
    };
  }
}
