import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Product } from '../data/products';
import {
  isSafeCheckoutUrl,
  isValidShopifyCartGid,
  isValidShopifyCartLineGid,
  ShopifyCartData,
} from '../shopify/shopifyUtils';
import {
  addShopifyCartLines,
  createShopifyCart,
  fetchShopifyCart,
  removeShopifyCartLines,
  updateShopifyCartLines,
} from '../utils/shopifyClient';
import { getProductHandle } from '../utils/pdpLogic';
import {
  buildLuxuryCartWhatsAppMessage,
  calculateLuxuryCartSummary,
  clampCartQuantity,
  LuxuryCartLine,
  removeLocalCartLine,
  updateLocalCartLineQty,
  upsertLocalCartLine,
} from '../utils/cartLogic';

const SHOPIFY_CART_ID_KEY = 'ezviz_shopify_cart_id_v1';
const LOCAL_CART_LINES_KEY = 'ezviz_luxury_cart_lines_v1';

export interface AddCartItemParams {
  product: Product;
  variantId?: string;
  quantity?: number;
  openDrawer?: boolean;
}

export interface CheckoutActionResult {
  redirected: boolean;
  notice?: string;
  whatsAppMessage?: string;
}

interface CartContextValue {
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  cartId: string | null;
  lines: LuxuryCartLine[];
  totalQuantity: number;
  subtotal: number;
  currencyCode: string;
  checkoutUrl: string | null;
  shopifyConnected: boolean;
  isHydrating: boolean;
  isMutating: boolean;
  pendingLineIds: Record<string, boolean>;
  cartError: string | null;
  clearCartError: () => void;
  addItem: (params: AddCartItemParams) => Promise<void>;
  updateItemQuantity: (lineId: string, nextQty: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  proceedToCheckout: () => Promise<CheckoutActionResult>;
}

const CartContext = createContext<CartContextValue | null>(null);

function readStorageString(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorageString(key: string, value: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota errors
  }
}

function loadLocalLines(): LuxuryCartLine[] {
  const raw = readStorageString(LOCAL_CART_LINES_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LuxuryCartLine =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.unitPrice === 'number' &&
        typeof item.quantity === 'number' &&
        item.quantity >= 1
    );
  } catch {
    return [];
  }
}

function mapShopifyCartToLuxuryLines(cart: ShopifyCartData): LuxuryCartLine[] {
  return cart.lines.map((line) => ({
    id: line.id,
    productId: line.productId,
    productHandle: line.productHandle,
    title: line.title,
    variantId: line.merchandiseId,
    variantTitle: line.variantTitle,
    shopifyVariantId: line.merchandiseId,
    sku: line.sku,
    image: line.image,
    unitPrice: line.unitPrice,
    linePrice: line.linePrice,
    quantity: line.quantity,
    availableForSale: line.availableForSale,
    quantityAvailable: line.quantityAvailable,
    currencyCode: line.currencyCode || cart.currencyCode || 'LKR',
  }));
}

interface CartProviderProps {
  shopifyConnected: boolean;
  shopifyStoreDomain?: string;
  children: ReactNode;
}

export function CartProvider({
  shopifyConnected,
  shopifyStoreDomain,
  children,
}: CartProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [cartId, setCartId] = useState<string | null>(() => {
    const stored = readStorageString(SHOPIFY_CART_ID_KEY);
    return stored && isValidShopifyCartGid(stored) ? stored : null;
  });
  const [lines, setLines] = useState<LuxuryCartLine[]>(() => loadLocalLines());
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [currencyCode, setCurrencyCode] = useState<string>('LKR');
  const [isHydrating, setIsHydrating] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [pendingLineIds, setPendingLineIds] = useState<Record<string, boolean>>(
    {}
  );
  const [cartError, setCartError] = useState<string | null>(null);

  const hydratedCartIdRef = useRef<string | null>(null);

  const applyShopifyCart = useCallback((cart: ShopifyCartData | null) => {
    if (!cart) {
      setCartId(null);
      writeStorageString(SHOPIFY_CART_ID_KEY, null);
      setCheckoutUrl(null);
      setLines([]);
      return;
    }
    setCartId(cart.id);
    writeStorageString(SHOPIFY_CART_ID_KEY, cart.id);
    setCheckoutUrl(cart.checkoutUrl);
    setCurrencyCode(cart.currencyCode || 'LKR');
    setLines(mapShopifyCartToLuxuryLines(cart));
  }, []);

  // Persist local lines whenever they change so reloads always retain the cart
  useEffect(() => {
    writeStorageString(LOCAL_CART_LINES_KEY, JSON.stringify(lines));
  }, [lines]);

  // Hydrate existing Shopify cartId from Storefront API on mount when connected
  useEffect(() => {
    if (!shopifyConnected || !cartId) return;
    if (hydratedCartIdRef.current === cartId) return;
    hydratedCartIdRef.current = cartId;

    let cancelled = false;
    setIsHydrating(true);
    fetchShopifyCart(cartId)
      .then((res) => {
        if (cancelled) return;
        if (res.ok && res.cart) {
          applyShopifyCart(res.cart);
        } else if (res.ok && res.cart === null) {
          // Expired or completed Shopify cart
          setCartId(null);
          writeStorageString(SHOPIFY_CART_ID_KEY, null);
          setCheckoutUrl(null);
        }
      })
      .finally(() => {
        if (!cancelled) setIsHydrating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [shopifyConnected, cartId, applyShopifyCart]);

  const openCart = useCallback(() => {
    setCartError(null);
    setIsOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsOpen(false);
  }, []);

  const clearCartError = useCallback(() => {
    setCartError(null);
  }, []);

  const setLinePending = useCallback((lineId: string, pending: boolean) => {
    setPendingLineIds((prev) => {
      if (!pending) {
        const next = { ...prev };
        delete next[lineId];
        return next;
      }
      return { ...prev, [lineId]: true };
    });
  }, []);

  const addItem = useCallback(
    async ({
      product,
      variantId,
      quantity = 1,
      openDrawer = true,
    }: AddCartItemParams) => {
      if (!product.inStock || product.basePrice <= 0) return;

      const selectedVariant =
        product.variants.find((v) => v.id === variantId) ?? product.variants[0];
      const safeQty = Math.max(1, Math.min(20, Math.round(quantity)));
      const unitPrice = product.basePrice + (selectedVariant?.priceDelta ?? 0);
      const handle = getProductHandle(product);

      setCartError(null);
      if (openDrawer) {
        setIsOpen(true);
      }

      // Live Shopify Storefront API path when connected & variant has Shopify GID
      if (shopifyConnected && selectedVariant?.shopifyVariantId) {
        setIsMutating(true);
        try {
          const response =
            cartId && isValidShopifyCartGid(cartId)
              ? await addShopifyCartLines(cartId, [
                  {
                    merchandiseId: selectedVariant.shopifyVariantId,
                    quantity: safeQty,
                  },
                ])
              : await createShopifyCart([
                  {
                    merchandiseId: selectedVariant.shopifyVariantId,
                    quantity: safeQty,
                  },
                ]);

          if (response.ok && response.cart) {
            applyShopifyCart(response.cart);
            return;
          }
          if (response.message) {
            setCartError(response.message);
          }
        } finally {
          setIsMutating(false);
        }
      }

      // Seamless local persisted cart path (when Shopify credentials are unset in preview)
      const localLineId = `${product.id}::${selectedVariant?.id ?? 'default'}`;
      setLines((prev) => {
        const result = upsertLocalCartLine(prev, {
          id: localLineId,
          productId: product.id,
          productHandle: handle,
          title: product.name,
          variantId: selectedVariant?.id ?? 'default',
          variantTitle: selectedVariant?.label ?? '',
          shopifyVariantId: selectedVariant?.shopifyVariantId,
          sku: product.sku,
          image: product.image,
          unitPrice,
          quantity: safeQty,
          availableForSale: product.inStock,
          quantityAvailable: null,
          currencyCode: 'LKR',
        });
        if (result.cappedAtStock) {
          setCartError('Adjusted to maximum available stock for this camera.');
        }
        return result.lines;
      });
    },
    [shopifyConnected, cartId, applyShopifyCart]
  );

  const updateItemQuantity = useCallback(
    async (lineId: string, nextQty: number) => {
      const targetLine = lines.find((l) => l.id === lineId);
      if (!targetLine) return;

      if (nextQty <= 0) {
        await removeItem(lineId);
        return;
      }

      const clamped = clampCartQuantity(
        nextQty,
        targetLine.quantityAvailable,
        targetLine.availableForSale
      );

      if (clamped.cappedAtStock) {
        setCartError(
          `Only ${clamped.maxAllowed} unit${
            clamped.maxAllowed === 1 ? '' : 's'
          } currently available in stock.`
        );
      } else {
        setCartError(null);
      }

      if (clamped.quantity === targetLine.quantity) {
        return;
      }

      setLinePending(lineId, true);
      try {
        if (
          shopifyConnected &&
          cartId &&
          isValidShopifyCartGid(cartId) &&
          isValidShopifyCartLineGid(lineId)
        ) {
          const res = await updateShopifyCartLines(cartId, [
            { id: lineId, quantity: clamped.quantity },
          ]);
          if (res.ok && res.cart) {
            applyShopifyCart(res.cart);
            return;
          }
          setCartError(
            res.message || 'Could not update quantity. Please try again.'
          );
          return;
        }

        // Local persisted mode
        setLines((prev) => {
          const updated = updateLocalCartLineQty(prev, lineId, clamped.quantity);
          return updated.lines;
        });
      } finally {
        setLinePending(lineId, false);
      }
    },
    [lines, shopifyConnected, cartId, applyShopifyCart, setLinePending]
  );

  const removeItem = useCallback(
    async (lineId: string) => {
      setCartError(null);
      setLinePending(lineId, true);
      try {
        if (
          shopifyConnected &&
          cartId &&
          isValidShopifyCartGid(cartId) &&
          isValidShopifyCartLineGid(lineId)
        ) {
          const res = await removeShopifyCartLines(cartId, [lineId]);
          if (res.ok && res.cart) {
            applyShopifyCart(res.cart);
            return;
          }
          setCartError(
            res.message || 'Could not remove item right now. Please try again.'
          );
          return;
        }

        setLines((prev) => removeLocalCartLine(prev, lineId));
      } finally {
        setLinePending(lineId, false);
      }
    },
    [shopifyConnected, cartId, applyShopifyCart, setLinePending]
  );

  const summary = useMemo(() => calculateLuxuryCartSummary(lines), [lines]);

  const proceedToCheckout = useCallback(async (): Promise<CheckoutActionResult> => {
    if (lines.length === 0) {
      return { redirected: false };
    }

    // 1. Direct live Shopify checkoutUrl if already present and verified
    if (
      checkoutUrl &&
      isSafeCheckoutUrl(checkoutUrl, shopifyStoreDomain ?? null)
    ) {
      window.location.assign(checkoutUrl);
      return { redirected: true };
    }

    // 2. If Shopify is connected and items have variant GIDs, create a live cart on demand
    if (shopifyConnected) {
      const shopifyLines = lines
        .filter((l) => Boolean(l.shopifyVariantId))
        .map((l) => ({
          merchandiseId: l.shopifyVariantId!,
          quantity: l.quantity,
        }));

      if (shopifyLines.length > 0) {
        setIsMutating(true);
        try {
          const created = await createShopifyCart(shopifyLines);
          if (
            created.ok &&
            created.cart &&
            isSafeCheckoutUrl(
              created.cart.checkoutUrl,
              shopifyStoreDomain ?? null
            )
          ) {
            applyShopifyCart(created.cart);
            window.location.assign(created.cart.checkoutUrl);
            return { redirected: true };
          }
          if (created.message) {
            setCartError(created.message);
          }
        } finally {
          setIsMutating(false);
        }
      }
    }

    // 3. Preview fallback when Shopify env credentials are not yet configured
    return {
      redirected: false,
      notice:
        'Connect your Shopify Storefront credentials to enable hosted Shopify Checkout, or complete this order instantly via WhatsApp.',
      whatsAppMessage: buildLuxuryCartWhatsAppMessage(lines, summary.subtotal),
    };
  }, [
    lines,
    checkoutUrl,
    shopifyStoreDomain,
    shopifyConnected,
    applyShopifyCart,
    summary.subtotal,
  ]);

  const value = useMemo<CartContextValue>(
    () => ({
      isOpen,
      openCart,
      closeCart,
      cartId,
      lines,
      totalQuantity: summary.totalQuantity,
      subtotal: summary.subtotal,
      currencyCode,
      checkoutUrl,
      shopifyConnected,
      isHydrating,
      isMutating,
      pendingLineIds,
      cartError,
      clearCartError,
      addItem,
      updateItemQuantity,
      removeItem,
      proceedToCheckout,
    }),
    [
      isOpen,
      openCart,
      closeCart,
      cartId,
      lines,
      summary.totalQuantity,
      summary.subtotal,
      currencyCode,
      checkoutUrl,
      shopifyConnected,
      isHydrating,
      isMutating,
      pendingLineIds,
      cartError,
      clearCartError,
      addItem,
      updateItemQuantity,
      removeItem,
      proceedToCheckout,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
