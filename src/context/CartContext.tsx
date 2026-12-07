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
  buildValidatedCartCreateLines,
  DEFAULT_SHOPIFY_STORE_DOMAIN,
  isValidShopifyCartGid,
  isValidShopifyCartLineGid,
  normalizeShopifyCheckoutUrl,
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
import {
  trackMetaAddToCart,
  trackMetaInitiateCheckout,
} from '../utils/metaPixel';

const SHOPIFY_CART_ID_KEY = 'ezviz_shopify_cart_id_v1';
const LOCAL_CART_LINES_KEY = 'ezviz_luxury_cart_lines_v1';

export interface AddCartItemParams {
  product: Product;
  variantId?: string;
  shopifyVariantId?: string;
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
      shopifyVariantId,
      quantity = 1,
      openDrawer = true,
    }: AddCartItemParams) => {
      const selectedVariant =
        product.variants.find(
          (v) =>
            v.id === variantId ||
            (shopifyVariantId && v.shopifyVariantId === shopifyVariantId)
        ) ?? product.variants[0];
      const resolvedVariantGid =
        shopifyVariantId ?? selectedVariant?.shopifyVariantId;
      const unitPrice =
        typeof selectedVariant?.price === 'number' && selectedVariant.price > 0
          ? selectedVariant.price
          : product.basePrice + (selectedVariant?.priceDelta ?? 0);
      const isVariantAvailable =
        typeof selectedVariant?.availableForSale === 'boolean'
          ? selectedVariant.availableForSale
          : product.inStock;

      if (!isVariantAvailable || unitPrice <= 0) return;

      const safeQty = Math.max(1, Math.min(20, Math.round(quantity)));
      const handle = getProductHandle(product);

      setCartError(null);
      if (openDrawer) {
        setIsOpen(true);
      }

      // Live Shopify Storefront API cartCreate / cartLinesAdd path
      if (shopifyConnected && resolvedVariantGid) {
        setIsMutating(true);
        try {
          const lineInput = [
            {
              merchandiseId: resolvedVariantGid,
              quantity: safeQty,
            },
          ];

          let response =
            cartId && isValidShopifyCartGid(cartId)
              ? await addShopifyCartLines(cartId, lineInput)
              : await createShopifyCart(lineInput);

          // If an older stored Shopify cart expired, create a fresh Shopify cart automatically
          if ((!response.ok || !response.cart) && cartId) {
            response = await createShopifyCart(lineInput);
          }

          if (response.ok && response.cart) {
            applyShopifyCart(response.cart);
            trackMetaAddToCart({
              id: product.sku || product.id,
              name: product.name,
              unitPrice,
              quantity: safeQty,
              currency: response.cart.currencyCode || product.currencyCode || 'LKR',
            });
            return;
          }
          setCartError(
            response.message || 'Unable to add this item to your Shopify cart.'
          );
          return;
        } finally {
          setIsMutating(false);
        }
      }

      // Local fallback when Storefront API is not yet connected
      const localLineId = `${product.id}::${selectedVariant?.id ?? 'default'}`;
      setLines((prev) => {
        const result = upsertLocalCartLine(prev, {
          id: localLineId,
          productId: product.id,
          productHandle: handle,
          title: product.name,
          variantId: selectedVariant?.id ?? 'default',
          variantTitle: selectedVariant?.label ?? '',
          shopifyVariantId: resolvedVariantGid,
          sku: product.sku,
          image: product.image,
          unitPrice,
          quantity: safeQty,
          availableForSale: isVariantAvailable,
          quantityAvailable: null,
          currencyCode: product.currencyCode || 'LKR',
        });
        if (result.cappedAtStock) {
          setCartError('Adjusted to maximum available stock for this item.');
        }
        return result.lines;
      });
      trackMetaAddToCart({
        id: product.sku || product.id,
        name: product.name,
        unitPrice,
        quantity: safeQty,
        currency: product.currencyCode || 'LKR',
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

    trackMetaInitiateCheckout({
      items: lines.map((l) => ({
        id: l.sku || l.productId,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
      })),
      currency: currencyCode || 'LKR',
    });

    const targetDomain = shopifyStoreDomain || DEFAULT_SHOPIFY_STORE_DOMAIN;

    try {
      // Create a fresh Shopify checkout session via the Storefront API `cartCreate`
      // mutation using strictly validated ProductVariant GIDs and integer quantities.
      if (shopifyConnected) {
        const validatedLines = buildValidatedCartCreateLines(
          lines.map((l) => ({
            merchandiseId: l.shopifyVariantId,
            quantity: l.quantity,
          }))
        );

        if (validatedLines.length > 0) {
          setIsMutating(true);
          try {
            const created = await createShopifyCart(validatedLines);
            const safeCheckoutUrl = created.ok
              ? normalizeShopifyCheckoutUrl(
                  created.cart?.checkoutUrl,
                  targetDomain
                )
              : null;

            if (created.ok && created.cart && safeCheckoutUrl) {
              applyShopifyCart({
                ...created.cart,
                checkoutUrl: safeCheckoutUrl,
              });
              window.location.assign(safeCheckoutUrl);
              return { redirected: true };
            }

            console.error('[Shopify Checkout] Failed to redirect after cartCreate:', {
              ok: created.ok,
              code: created.code,
              message: created.message,
              rawCheckoutUrl: created.cart?.checkoutUrl,
            });
            setCartError(
              created.message ||
                'Unable to initiate Shopify Checkout right now. Please try again.'
            );
            return { redirected: false };
          } finally {
            setIsMutating(false);
          }
        }

        // Fallback if a valid live Shopify checkoutUrl already exists on the cart
        const existingSafeUrl = normalizeShopifyCheckoutUrl(
          checkoutUrl,
          targetDomain
        );
        if (existingSafeUrl) {
          window.location.assign(existingSafeUrl);
          return { redirected: true };
        }
      }

      // Notice when VITE_SHOPIFY_STOREFRONT_TOKEN is not yet configured
      return {
        redirected: false,
        notice:
          'Add your public Shopify Storefront access token (VITE_SHOPIFY_STOREFRONT_TOKEN) to redirect directly to Shopify Checkout, or complete this order via WhatsApp.',
        whatsAppMessage: buildLuxuryCartWhatsAppMessage(lines, summary.subtotal),
      };
    } catch (err) {
      console.error('[Shopify Checkout] Unexpected error during proceedToCheckout:', err);
      setCartError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to initiate Shopify Checkout right now. Please try again.'
      );
      return { redirected: false };
    }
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
