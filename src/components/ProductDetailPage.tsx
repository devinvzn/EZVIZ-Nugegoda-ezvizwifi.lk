import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from 'motion/react';
import {
  ArrowRight,
  Box,
  Check,
  ChevronRight,
  GitCompareArrows,
  Loader2,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { Product, ProductCategory } from '../data/products';
import { getProductDetailProfile } from '../data/productDetailProfile';
import { useComparison } from '../context/ComparisonContext';
import { isComparableCameraProduct } from '../utils/comparisonLogic';
import { isCameraStorageCalculable } from '../utils/storageCalculatorLogic';
import {
  ShopifyProductDetailData,
  ShopifyStoreStatus,
} from '../shopify/shopifyUtils';
import { formatShopRs, getShopCategoryTag } from '../utils/shopLogic';
import { formatKokoInstallmentRs } from '../utils/paymentLogic';
import {
  buildPdpMediaGallery,
  buildPdpSpecTable,
  buildPdpVariants,
  buildProductFromShopifyDetail,
  calculateSavingsPercent,
  getProductHandle,
  getRelatedCameras,
  parseSafeHtmlBlocks,
  resolveProductWarrantyLabel,
} from '../utils/pdpLogic';
import {
  createShopifyCart,
  fetchShopifyProductByHandle,
} from '../utils/shopifyClient';
import {
  buildValidatedCartCreateLines,
  DEFAULT_SHOPIFY_STORE_DOMAIN,
  normalizeShopifyCheckoutUrl,
} from '../shopify/shopifyUtils';
import { useSeoMetadata } from '../utils/useSeoMetadata';
import { trackMetaViewContent } from '../utils/metaPixel';
import { PdpVisualStage } from './pdp/PdpVisualStage';
import { MemoryCardStorageCalculator } from './pdp/MemoryCardStorageCalculator';
import { LuxuryShopProductCard } from './shop/LuxuryShopProductCard';
import { PaymentBadgesStrip } from './PaymentBadgesStrip';
import {
  CHRISTMAS_SALE_CONFIG,
  ENABLE_CHRISTMAS_SALE,
} from '../config/seasonal';
import { EASE_CINEMATIC, SPRING_SNAPPY } from './MotionPrimitives';

type DetailTabId = 'overview' | 'specs' | 'box';

const DETAIL_TABS: ReadonlyArray<{ id: DetailTabId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'specs', label: 'Specifications' },
  { id: 'box', label: 'In The Box' },
];

interface ProductDetailPageProps {
  product: Product | null;
  productHandle?: string;
  isCatalogLoading?: boolean;
  allProducts: Product[];
  shopifyStatus?: ShopifyStoreStatus;
  onBackHome: () => void;
  onBackToProducts: (category?: 'all' | ProductCategory) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (params: {
    product: Product;
    variantId: string;
    shopifyVariantId?: string;
    includeInstallation: boolean;
    quantity: number;
  }) => void;
  onQuickAdd: (product: Product) => void;
  onBuyNow: (params: {
    product: Product;
    variantId: string;
    shopifyVariantId?: string;
    includeInstallation: boolean;
    quantity: number;
  }) => void;
  onWhatsAppOrder: (title: string, message: string) => void;
}

export function ProductDetailPage({
  product,
  productHandle,
  isCatalogLoading = false,
  allProducts,
  shopifyStatus,
  onBackHome,
  onBackToProducts,
  onSelectProduct,
  onAddToCart,
  onQuickAdd,
  onBuyNow,
}: ProductDetailPageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const {
    comparedProducts,
    isCompared,
    toggleCompare,
    openComparisonModal,
  } = useComparison();
  const [liveDetail, setLiveDetail] = useState<ShopifyProductDetailData | null>(
    null
  );
  const [isLoadingDetail, setIsLoadingDetail] = useState(true);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTabId>('overview');
  const [justAdded, setJustAdded] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  const [buyNotice, setBuyNotice] = useState<string | null>(null);
  const addedTimerRef = useRef<number | null>(null);

  const handle = product
    ? getProductHandle(product)
    : (productHandle ?? '').trim().toLowerCase();

  // Dynamically fetch live Shopify product detail by handle via Storefront API
  useEffect(() => {
    let cancelled = false;
    setLiveDetail(null);
    setSelectedVariantIdx(0);
    setQuantity(1);
    setActiveTab('overview');
    setJustAdded(false);
    setBuyNotice(null);

    if (!handle) {
      setIsLoadingDetail(false);
      return;
    }

    setIsLoadingDetail(true);
    fetchShopifyProductByHandle(handle)
      .then((res) => {
        if (cancelled) return;
        if (res.connected && res.found && res.product) {
          setLiveDetail(res.product);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingDetail(false);
      });

    return () => {
      cancelled = true;
    };
  }, [handle]);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const resolvedProduct = useMemo<Product | null>(() => {
    if (liveDetail) {
      return buildProductFromShopifyDetail(liveDetail, product ?? undefined);
    }
    return product;
  }, [liveDetail, product]);

  const profile = useMemo(
    () => (resolvedProduct ? getProductDetailProfile(resolvedProduct) : null),
    [resolvedProduct]
  );
  const variants = useMemo(
    () => (resolvedProduct ? buildPdpVariants(resolvedProduct, liveDetail) : []),
    [resolvedProduct, liveDetail]
  );
  const activeVariant = variants[selectedVariantIdx] ?? variants[0];
  const mediaGallery = useMemo(
    () =>
      resolvedProduct && profile
        ? buildPdpMediaGallery(
            resolvedProduct,
            profile,
            liveDetail,
            activeVariant?.label
          )
        : [],
    [resolvedProduct, profile, liveDetail, activeVariant?.label]
  );

  const seoWarrantyLabel = resolvedProduct
    ? resolveProductWarrantyLabel(resolvedProduct)
    : null;
  const seoPrice = activeVariant?.price ?? resolvedProduct?.basePrice ?? null;
  const activeShopifyVariant = liveDetail?.variants.find(
    (v) =>
      (activeVariant?.shopifyVariantId &&
        v.shopifyVariantId === activeVariant.shopifyVariantId) ||
      v.id === activeVariant?.id
  );
  const seoSku =
    activeShopifyVariant?.sku ||
    liveDetail?.variants[selectedVariantIdx]?.sku ||
    resolvedProduct?.sku ||
    null;
  const seoInStock = activeVariant
    ? Boolean(activeVariant.availableForSale && (seoPrice ?? 0) > 0)
    : Boolean(resolvedProduct?.inStock);
  const seoSummary =
    liveDetail?.description ||
    resolvedProduct?.description ||
    resolvedProduct?.tagline ||
    resolvedProduct?.shortSpec ||
    null;

  useSeoMetadata(
    {
      page: 'product',
      product: resolvedProduct,
      productTitle: liveDetail?.title || resolvedProduct?.name || null,
      selectedVariantLabel: activeVariant?.label,
      activePrice: seoPrice,
      activeSku: seoSku,
      inStock: seoInStock,
      warrantyLabel: seoWarrantyLabel,
      summary: seoSummary,
    },
    Boolean(resolvedProduct)
  );

  const trackedViewProductKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (!resolvedProduct) return;
    const productKey = resolvedProduct.shopifyHandle || resolvedProduct.id;
    if (trackedViewProductKeyRef.current === productKey) return;
    trackedViewProductKeyRef.current = productKey;
    trackMetaViewContent({
      id: resolvedProduct.sku || resolvedProduct.id,
      name: liveDetail?.title || resolvedProduct.name,
      category: resolvedProduct.categoryLabel,
      price: activeVariant?.price ?? resolvedProduct.basePrice,
      currency: resolvedProduct.currencyCode || 'LKR',
    });
  }, [resolvedProduct, liveDetail?.title, activeVariant?.price]);
  const specRows = useMemo(
    () =>
      resolvedProduct && profile
        ? buildPdpSpecTable(resolvedProduct, profile)
        : [],
    [resolvedProduct, profile]
  );
  const relatedCameras = useMemo(
    () =>
      resolvedProduct
        ? getRelatedCameras(
            resolvedProduct,
            allProducts,
            liveDetail?.relatedProducts ?? []
          )
        : [],
    [resolvedProduct, allProducts, liveDetail]
  );
  const safeHtmlBlocks = useMemo(
    () => parseSafeHtmlBlocks(liveDetail?.descriptionHtml),
    [liveDetail?.descriptionHtml]
  );

  // Loading skeleton while fetching live Shopify product
  if (!resolvedProduct || !profile) {
    const waiting = isLoadingDetail || isCatalogLoading;
    return (
      <section className="relative min-h-screen w-full overflow-x-hidden bg-[#05080F] px-4 pb-24 pt-28 text-white sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="luxury-dot-grid pointer-events-none absolute inset-0 opacity-60"
        />
        <div className="relative z-10 mx-auto max-w-[1240px]">
          {waiting ? (
            <div
              data-testid="pdp-loading-skeleton"
              aria-busy="true"
              className="grid grid-cols-1 gap-10 lg:grid-cols-12"
            >
              <div className="luxury-glass-shimmer aspect-[4/3] rounded-[28px] border border-white/[0.08] bg-[#0A1120]/75 lg:col-span-7" />
              <div className="luxury-glass-shimmer min-h-[420px] rounded-[28px] border border-white/[0.08] bg-[#0A1120]/75 lg:col-span-5" />
            </div>
          ) : (
            <div
              data-testid="pdp-not-found-state"
              className="mx-auto mt-12 max-w-lg rounded-[28px] border border-white/[0.1] bg-[#0A1120]/80 px-8 py-14 text-center backdrop-blur-2xl"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-cyan-300/35 bg-cyan-400/10 text-cyan-300">
                <Store className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="mt-5 font-serif-editorial text-3xl font-light text-white">
                {shopifyStatus?.connected
                  ? 'Product Not Found'
                  : 'Connect Shopify Storefront'}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                {shopifyStatus?.connected
                  ? 'This product is not currently published in your Shopify store.'
                  : 'Set your public VITE_SHOPIFY_STOREFRONT_TOKEN to load live product details, LKR pricing, and inventory.'}
              </p>
              <button
                type="button"
                onClick={() => onBackToProducts('all')}
                className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-full border border-cyan-300/55 bg-cyan-400/14 px-6 text-xs font-semibold text-white transition-colors hover:bg-cyan-300 hover:text-[#05080F]"
              >
                <span>Back to Shop</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  const displayTitle = liveDetail?.title || resolvedProduct.name;
  const vendorTag = (
    liveDetail?.vendor ||
    resolvedProduct.vendor ||
    `EZVIZ · ${getShopCategoryTag(resolvedProduct)}`
  ).toUpperCase();
  const unitPrice = activeVariant?.price ?? resolvedProduct.basePrice;
  const compareAtPrice =
    activeVariant?.compareAtPrice ?? resolvedProduct.compareAtPrice;
  const savingsPct = calculateSavingsPercent(unitPrice, compareAtPrice);
  const isAvailable = Boolean(activeVariant?.availableForSale && unitPrice > 0);
  const hasMultipleVariants = variants.length > 1;
  const showStorageCalculator = isCameraStorageCalculable(resolvedProduct);
  const canCompareCamera = isComparableCameraProduct(resolvedProduct);
  const isCurrentCompared =
    canCompareCamera && isCompared(resolvedProduct.id);
  const warrantyBadgeLabel = resolveProductWarrantyLabel(resolvedProduct);

  const resolveCartVariantId = () => {
    const matched = resolvedProduct.variants.find(
      (v) =>
        v.id === activeVariant?.id ||
        (activeVariant?.shopifyVariantId &&
          v.shopifyVariantId === activeVariant.shopifyVariantId)
    );
    return matched?.id ?? resolvedProduct.variants[0]?.id ?? 'standard';
  };

  const handleAddToCartClick = () => {
    if (!isAvailable) return;
    onAddToCart({
      product: resolvedProduct,
      variantId: resolveCartVariantId(),
      shopifyVariantId: activeVariant?.shopifyVariantId,
      includeInstallation: false,
      quantity,
    });
    setJustAdded(true);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
    }, 1500);
  };

  const handleBuyNowClick = async () => {
    if (!isAvailable || isBuyingNow) return;
    setBuyNotice(null);

    const validatedLines = buildValidatedCartCreateLines([
      { merchandiseId: activeVariant?.shopifyVariantId, quantity },
    ]);
    if (shopifyStatus?.connected && validatedLines.length > 0) {
      setIsBuyingNow(true);
      try {
        const res = await createShopifyCart(validatedLines);
        const targetDomain =
          shopifyStatus.storeDomain || DEFAULT_SHOPIFY_STORE_DOMAIN;
        const safeCheckoutUrl = res.ok
          ? normalizeShopifyCheckoutUrl(res.cart?.checkoutUrl, targetDomain)
          : null;

        if (safeCheckoutUrl) {
          window.location.assign(safeCheckoutUrl);
          return;
        }
        console.error('[PDP Buy Now] Failed to redirect after cartCreate:', {
          ok: res.ok,
          code: res.code,
          message: res.message,
          rawCheckoutUrl: res.cart?.checkoutUrl,
        });
        setBuyNotice(
          res.message ||
            'Unable to redirect to Shopify Checkout right now. Opening your cart.'
        );
      } catch (err) {
        console.error('[PDP Buy Now] Unexpected checkout exception:', err);
        setBuyNotice(
          'Unable to redirect to Shopify Checkout right now. Opening your cart.'
        );
      } finally {
        setIsBuyingNow(false);
      }
    }

    onBuyNow({
      product: resolvedProduct,
      variantId: resolveCartVariantId(),
      shopifyVariantId: activeVariant?.shopifyVariantId,
      includeInstallation: false,
      quantity,
    });
  };

  return (
    <article
      aria-labelledby="pdp-product-title"
      className="relative min-h-screen w-full overflow-x-hidden bg-[#05080F] text-white"
    >
      {/* Subtle dotted-grid architectural backdrop */}
      <div
        aria-hidden="true"
        className="luxury-dot-grid pointer-events-none absolute inset-0 opacity-60"
      />

      {/* Top atmospheric radial cyan & indigo ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px] overflow-hidden"
      >
        <div
          className="shop-ambient-breathe absolute left-1/2 -top-44 h-[520px] w-[820px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(34, 211, 238, 0.2) 0%, rgba(14, 165, 233, 0.08) 44%, transparent 74%)',
          }}
        />
        <div
          className="shop-ambient-drift absolute -left-24 top-24 h-[380px] w-[380px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(56, 189, 248, 0.14) 0%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1240px] px-4 pb-24 pt-24 sm:px-6 sm:pt-28 lg:px-8 lg:pb-28">
        {/* 1. CLEAN BREADCRUMB TRAIL */}
        <motion.nav
          aria-label="Breadcrumb"
          data-testid="pdp-breadcrumb"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_CINEMATIC }}
          className="mb-7 flex flex-wrap items-center gap-2 text-xs text-slate-400"
        >
          <button
            type="button"
            onClick={onBackHome}
            className="transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            Home
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
          <button
            type="button"
            onClick={() => onBackToProducts('all')}
            className="transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            Shop
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
          <span className="truncate max-w-[260px] sm:max-w-md font-medium text-slate-200">
            {displayTitle}
          </span>
        </motion.nav>

        {/* 2. ABOVE-THE-FOLD SPLIT SHOWCASE (2 columns desktop, stacked mobile) */}
        <section className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT COLUMN: Interactive Product Visual Stage */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.56, ease: EASE_CINEMATIC }}
            className="lg:col-span-6 xl:col-span-7"
          >
            <PdpVisualStage
              media={mediaGallery}
              productName={displayTitle}
              sku={resolvedProduct.sku}
              isAvailable={isAvailable}
            />
          </motion.div>

          {/* RIGHT COLUMN: Luxury Purchase Panel */}
          <div className="lg:col-span-6 xl:col-span-5">
            <div className="rounded-[28px] border border-white/[0.1] bg-[#0A1120]/76 p-5 sm:p-7 shadow-[0_28px_76px_-28px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.09)] backdrop-blur-2xl">
              {/* Uppercase muted category / vendor tag */}
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_CINEMATIC }}
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-cyan-300/85"
              >
                {vendorTag}
              </motion.p>

              {/* Editorial serif product title with masked upward text-reveal */}
              <h1
                id="pdp-product-title"
                className="mt-2 font-serif-editorial text-3xl font-light leading-[1.06] tracking-[-0.02em] text-white sm:text-4xl lg:text-[38px]"
              >
                <span className="inline-block overflow-hidden pb-[0.06em]">
                  <motion.span
                    key={displayTitle}
                    initial={
                      prefersReducedMotion ? false : { y: '105%', opacity: 0 }
                    }
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{
                      duration: 0.72,
                      delay: 0.06,
                      ease: EASE_CINEMATIC,
                    }}
                    className="inline-block"
                  >
                    {displayTitle}
                  </motion.span>
                </span>
              </h1>

              {/* Concise tagline */}
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.14, ease: EASE_CINEMATIC }}
                className="mt-2 text-sm leading-relaxed text-slate-400"
              >
                {resolvedProduct.tagline}
              </motion.p>

              {/* Live Shopify Stock Badge */}
              <div className="mt-4" data-testid="pdp-stock-badge">
                {isAvailable ? (
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/[0.08] px-3.5 py-1.5 text-xs font-medium text-emerald-200">
                    <span className="relative flex h-2 w-2" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                    </span>
                    In Stock — Ready to Ship
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full border border-rose-400/30 bg-rose-500/[0.1] px-3.5 py-1.5 text-xs font-medium text-rose-200">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-rose-400"
                    />
                    Out of Stock
                  </span>
                )}
              </div>

              {/* Pricing Row: Christmas Deal Badge + Bold LKR price + Original Crossed-Out Price + Dynamic KOKO Pill */}
              <div
                data-testid="pdp-pricing-row"
                className="mt-4 border-y border-white/[0.08] py-4"
              >
                {unitPrice > 0 ? (
                  <>
                    {ENABLE_CHRISTMAS_SALE &&
                    compareAtPrice &&
                    compareAtPrice > unitPrice ? (
                      <div className="mb-2.5 flex flex-wrap items-center gap-2">
                        <span
                          data-testid="pdp-christmas-deal-badge"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D08A]/50 bg-gradient-to-r from-[#8F1222] to-[#B4182D] px-3 py-1 text-[11px] font-semibold tracking-[0.02em] text-white shadow-[0_8px_22px_-6px_rgba(180,24,45,0.85)]"
                        >
                          <span>{CHRISTMAS_SALE_CONFIG.dealBadgeLabel}</span>
                          {savingsPct ? (
                            <span className="font-mono text-[10px] font-bold text-[#FDE68A] tabular-nums">
                              −{savingsPct}%
                            </span>
                          ) : null}
                        </span>
                        <span className="text-xs font-medium text-[#F5D08A] tabular-nums">
                          Save {formatShopRs(Math.round(compareAtPrice - unitPrice))} ·{' '}
                          {CHRISTMAS_SALE_CONFIG.shortValidityLabel}
                        </span>
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-baseline gap-3">
                      <motion.span
                        key={unitPrice}
                        data-testid="pdp-sale-price"
                        initial={
                          prefersReducedMotion ? false : { opacity: 0.6, y: 4 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22 }}
                        className="text-3xl font-semibold tracking-[-0.02em] text-white tabular-nums sm:text-[32px]"
                      >
                        {formatShopRs(unitPrice)}
                      </motion.span>
                      {compareAtPrice && compareAtPrice > unitPrice ? (
                        <span
                          data-testid="pdp-original-price"
                          className="text-base font-medium text-slate-400 line-through tabular-nums sm:text-lg"
                        >
                          {formatShopRs(compareAtPrice)}
                        </span>
                      ) : null}
                      {!ENABLE_CHRISTMAS_SALE && savingsPct ? (
                        <span className="inline-flex items-center rounded-full border border-cyan-300/45 bg-cyan-400/15 px-2.5 py-0.5 text-xs font-semibold text-cyan-200">
                          Save {savingsPct}%
                        </span>
                      ) : null}
                    </div>

                    {/* Dynamic KOKO 3x Installment Pill (incl. 12% Koko convenience fee) */}
                    <motion.div
                      key={`koko-${unitPrice}`}
                      data-testid="pdp-koko-pill"
                      initial={
                        prefersReducedMotion ? false : { opacity: 0.7, y: 3 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22 }}
                      className="mt-3 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs text-slate-300 backdrop-blur-md"
                    >
                      <span>or 3 ×</span>
                      <span
                        data-testid="pdp-koko-amount"
                        className="font-mono font-semibold text-white tabular-nums"
                      >
                        {formatKokoInstallmentRs(unitPrice)}
                      </span>
                      <span>with</span>
                      <img
                        src="/images/koko-logo.png"
                        alt="KOKO"
                        draggable={false}
                        className="inline-block h-[15px] w-auto align-middle object-contain select-none drop-shadow-[0_0_2px_rgba(255,255,255,0.15)]"
                      />
                    </motion.div>
                  </>
                ) : (
                  <span className="text-xl font-medium text-slate-300">
                    Currently Unavailable
                  </span>
                )}
              </div>

              {/* Interactive Variant Selector (shown only when >1 variants exist) */}
              {hasMultipleVariants ? (
                <div className="mt-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                      Select Option
                    </span>
                    {activeVariant?.note ? (
                      <span className="text-xs text-slate-400">
                        {activeVariant.note}
                      </span>
                    ) : null}
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Product variants"
                    className="mt-2.5 flex flex-wrap gap-2"
                  >
                    {variants.map((variant, idx) => {
                      const isSelected = idx === selectedVariantIdx;
                      return (
                        <motion.button
                          key={variant.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          data-testid={`pdp-variant-${idx}`}
                          onClick={() => setSelectedVariantIdx(idx)}
                          whileTap={
                            prefersReducedMotion ? undefined : { scale: 0.96 }
                          }
                          transition={SPRING_SNAPPY}
                          className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                            isSelected
                              ? 'border-cyan-300/75 bg-cyan-400/16 text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.6),inset_0_1px_0_rgba(165,243,252,0.3)]'
                              : 'border-white/[0.1] bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.07] hover:text-white'
                          } ${!variant.availableForSale ? 'opacity-60' : ''}`}
                        >
                          <span>{variant.label}</span>
                          {variant.price > 0 && idx > 0 ? (
                            <span className="font-mono text-[11px] text-cyan-200/85 tabular-nums">
                              {formatShopRs(variant.price)}
                            </span>
                          ) : null}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Action Row: Quantity Stepper + Add to Cart + Buy Now (or Sold Out) */}
              <div className="mt-5 space-y-2.5">
                {isAvailable ? (
                  <>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      {/* Minimalist dark glass quantity stepper */}
                      <div
                        aria-label="Quantity selector"
                        className="inline-flex h-11 shrink-0 items-center justify-between rounded-full border border-white/[0.12] bg-[#05080F]/80 px-1.5 backdrop-blur-md sm:w-[122px]"
                      >
                        <motion.button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          whileTap={
                            prefersReducedMotion ? undefined : { scale: 0.88 }
                          }
                          disabled={quantity <= 1}
                          aria-label="Decrease quantity"
                          data-testid="pdp-qty-minus"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </motion.button>
                        <span
                          data-testid="pdp-qty-value"
                          className="min-w-[26px] text-center font-mono text-sm font-medium text-white tabular-nums"
                        >
                          {quantity}
                        </span>
                        <motion.button
                          type="button"
                          onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                          whileTap={
                            prefersReducedMotion ? undefined : { scale: 0.88 }
                          }
                          disabled={quantity >= 20}
                          aria-label="Increase quantity"
                          data-testid="pdp-qty-plus"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </motion.button>
                      </div>

                      {/* Primary Glowing Cyan "Add to Cart" Button */}
                      <motion.button
                        type="button"
                        onClick={handleAddToCartClick}
                        whileHover={
                          prefersReducedMotion ? undefined : { scale: 1.02 }
                        }
                        whileTap={
                          prefersReducedMotion ? undefined : { scale: 0.95 }
                        }
                        transition={SPRING_SNAPPY}
                        data-testid="pdp-add-to-cart-btn"
                        className={`relative flex h-11 flex-1 items-center justify-center overflow-hidden rounded-full px-6 text-sm font-semibold tracking-[0.01em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap ${
                          justAdded
                            ? 'border border-emerald-400/60 bg-emerald-400/20 text-emerald-100 shadow-[0_0_32px_-4px_rgba(52,211,153,0.55)]'
                            : 'border border-cyan-300/70 bg-cyan-300 text-[#05080F] shadow-[0_0_36px_-6px_rgba(34,211,238,0.65)] hover:bg-cyan-200'
                        }`}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {justAdded ? (
                            <motion.span
                              key="pdp-added"
                              initial={
                                prefersReducedMotion
                                  ? false
                                  : { opacity: 0, y: 10, scale: 0.9 }
                              }
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={
                                prefersReducedMotion
                                  ? undefined
                                  : { opacity: 0, y: -10 }
                              }
                              transition={SPRING_SNAPPY}
                              className="inline-flex items-center gap-2"
                            >
                              <Check
                                className="h-4 w-4 stroke-[2.5]"
                                aria-hidden="true"
                              />
                              <span>Added to Cart</span>
                            </motion.span>
                          ) : (
                            <motion.span
                              key="pdp-add"
                              initial={
                                prefersReducedMotion
                                  ? false
                                  : { opacity: 0, y: 10 }
                              }
                              animate={{ opacity: 1, y: 0 }}
                              exit={
                                prefersReducedMotion
                                  ? undefined
                                  : { opacity: 0, y: -10 }
                              }
                              transition={{ duration: 0.16, ease: EASE_CINEMATIC }}
                              className="inline-flex items-center gap-2"
                            >
                              <ShoppingBag
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                              <span>Add to Cart</span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    </div>

                    {/* Sleek Secondary "Buy Now" Button (Direct Shopify Checkout) */}
                    <motion.button
                      type="button"
                      onClick={handleBuyNowClick}
                      disabled={isBuyingNow}
                      whileHover={
                        prefersReducedMotion ? undefined : { scale: 1.015 }
                      }
                      whileTap={
                        prefersReducedMotion ? undefined : { scale: 0.96 }
                      }
                      transition={SPRING_SNAPPY}
                      data-testid="pdp-buy-now-btn"
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 text-sm font-medium text-white backdrop-blur-md transition-colors duration-200 hover:border-cyan-300/55 hover:bg-white/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 disabled:opacity-60"
                    >
                      {isBuyingNow ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin text-cyan-300"
                            aria-hidden="true"
                          />
                          <span>Connecting to Checkout...</span>
                        </>
                      ) : (
                        <>
                          <span>Buy Now</span>
                          <ArrowRight
                            className="h-4 w-4 text-cyan-300"
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </motion.button>

                    {buyNotice ? (
                      <p className="text-center text-xs text-slate-400">
                        {buyNotice}
                      </p>
                    ) : null}
                  </>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    data-testid="pdp-sold-out-primary"
                    className="flex h-11 w-full cursor-not-allowed items-center justify-center rounded-full border border-white/[0.09] bg-white/[0.04] px-6 text-sm font-medium text-slate-400"
                  >
                    Currently Sold Out
                  </button>
                )}

                {/* Compare Camera Action Row */}
                {canCompareCamera ? (
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      data-testid="pdp-compare-toggle-btn"
                      aria-pressed={isCurrentCompared}
                      onClick={() => toggleCompare(resolvedProduct)}
                      className={`inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full border px-4 text-xs font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap ${
                        isCurrentCompared
                          ? 'border-cyan-300/60 bg-cyan-400/14 text-cyan-100 hover:bg-cyan-400/20'
                          : 'border-white/[0.1] bg-white/[0.02] text-slate-300 hover:border-cyan-300/45 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      {isCurrentCompared ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 text-cyan-300"
                            aria-hidden="true"
                          />
                          <span>Added to Comparison</span>
                        </>
                      ) : (
                        <>
                          <GitCompareArrows
                            className="h-3.5 w-3.5 text-cyan-300"
                            aria-hidden="true"
                          />
                          <span>Compare This Camera</span>
                        </>
                      )}
                    </button>

                    {comparedProducts.length > 0 ? (
                      <button
                        type="button"
                        data-testid="pdp-open-compare-btn"
                        onClick={openComparisonModal}
                        className="inline-flex h-10 shrink-0 items-center justify-center rounded-full border border-cyan-300/45 bg-cyan-400/10 px-4 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-300 hover:text-[#05080F] whitespace-nowrap tabular-nums"
                      >
                        Compare ({comparedProducts.length})
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {/* Unified Accepted Payment Logos Strip directly under Buy Now */}
              <div className="mt-4 pt-1">
                <PaymentBadgesStrip
                  variant="pdp"
                  testId="pdp-payment-badges"
                  ariaLabel="Accepted payment and delivery methods"
                />
              </div>

              {/* Simplified 2-Column Fulfillment & Warranty Trust Row */}
              <div
                data-testid="pdp-trust-badges"
                className="mt-4 grid grid-cols-2 gap-2.5 border-t border-white/[0.08] pt-4"
              >
                <div className="flex items-center gap-2.5 rounded-2xl border border-white/[0.08] bg-[#05080F]/68 px-3 py-2.5 backdrop-blur-md">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cyan-300/25 bg-cyan-400/10 text-cyan-300">
                    <Store className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-[11.5px] font-medium leading-tight text-slate-200">
                    Store Pickup Available
                  </span>
                </div>

                <div className="flex items-center gap-2.5 rounded-2xl border border-white/[0.08] bg-[#05080F]/68 px-3 py-2.5 backdrop-blur-md">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cyan-300/25 bg-cyan-400/10 text-cyan-300">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span
                    data-testid="pdp-warranty-badge"
                    className="text-[11.5px] font-medium leading-tight text-slate-200"
                  >
                    {warrantyBadgeLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. ANIMATED DETAILS & TECHNICAL SPECS SECTION */}
        <section
          aria-label="Product overview, specifications, and included accessories"
          className="mt-20 lg:mt-24"
        >
          {/* Interactive Glassmorphism Tab Bar with sliding layoutId indicator */}
          <div className="flex justify-center">
            <LayoutGroup id="pdp-details-tabs">
              <div
                role="tablist"
                aria-label="Product details sections"
                className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/[0.1] bg-[#0A1120]/82 p-1.5 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.88)] backdrop-blur-2xl"
              >
                {DETAIL_TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <motion.button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      data-testid={`pdp-tab-${tab.id}`}
                      onClick={() => setActiveTab(tab.id)}
                      whileTap={
                        prefersReducedMotion ? undefined : { scale: 0.96 }
                      }
                      transition={SPRING_SNAPPY}
                      className={`relative inline-flex h-10 items-center justify-center rounded-full px-5 sm:px-7 text-xs sm:text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap ${
                        isActive
                          ? 'text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="pdp-details-tab-pill"
                          data-testid="pdp-active-tab-pill"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : {
                                  type: 'spring',
                                  stiffness: 400,
                                  damping: 32,
                                  mass: 0.8,
                                }
                          }
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full border border-cyan-300/60 bg-cyan-400/16 shadow-[0_0_24px_-4px_rgba(34,211,238,0.58),inset_0_1px_0_rgba(165,243,252,0.3)]"
                        />
                      ) : null}
                      <span className="relative z-10">{tab.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* Smooth Fade-Slide Tab Content Container */}
          <div className="mt-8 rounded-[28px] border border-white/[0.1] bg-[#0A1120]/74 p-6 sm:p-10 shadow-[0_28px_72px_-28px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl">
            <AnimatePresence mode="wait">
              {activeTab === 'overview' ? (
                <motion.div
                  key="tab-overview"
                  role="tabpanel"
                  data-testid="pdp-panel-overview"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: EASE_CINEMATIC }}
                  className="grid grid-cols-1 gap-8 lg:grid-cols-12"
                >
                  <div className="lg:col-span-7 space-y-5">
                    <h2 className="font-serif-editorial text-3xl font-light text-white sm:text-[34px]">
                      {profile.overviewHeading}
                    </h2>

                    {safeHtmlBlocks.length > 0 ? (
                      <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-slate-300">
                        {safeHtmlBlocks.map((block, idx) => {
                          if (block.type === 'heading') {
                            return (
                              <h3
                                key={`h-${idx}`}
                                className="pt-2 text-base font-medium text-white"
                              >
                                {block.text}
                              </h3>
                            );
                          }
                          if (block.type === 'list') {
                            return (
                              <ul key={`l-${idx}`} className="space-y-2">
                                {block.items.map((item, liIdx) => (
                                  <li
                                    key={`li-${idx}-${liIdx}`}
                                    className="flex items-start gap-2.5 text-slate-300"
                                  >
                                    <Check
                                      className="mt-1 h-4 w-4 shrink-0 text-cyan-300"
                                      aria-hidden="true"
                                    />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            );
                          }
                          return (
                            <p key={`p-${idx}`} className="text-slate-300">
                              {block.text}
                            </p>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-slate-300">
                        <p>{resolvedProduct.description}</p>
                        <p className="text-slate-400">
                          {profile.overviewSummary}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Key Capability Highlights Column */}
                  <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
                    {profile.overviewFeatures.slice(0, 4).map((feat) => (
                      <div
                        key={feat.title}
                        className="rounded-2xl border border-white/[0.08] bg-[#05080F]/65 px-5 py-4"
                      >
                        <p className="text-sm font-medium text-white">
                          {feat.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {feat.subtitle}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : activeTab === 'specs' ? (
                <motion.div
                  key="tab-specs"
                  role="tabpanel"
                  data-testid="pdp-panel-specs"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: EASE_CINEMATIC }}
                >
                  <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                    <h2 className="font-serif-editorial text-3xl font-light text-white sm:text-[34px]">
                      Technical Specifications
                    </h2>
                    <span className="font-mono text-xs text-slate-400">
                      {resolvedProduct.sku}
                    </span>
                  </div>

                  <dl className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {specRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex flex-col justify-between gap-1.5 rounded-2xl border border-white/[0.08] bg-[#05080F]/65 px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
                      >
                        <dt className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400 shrink-0">
                          {row.label}
                        </dt>
                        <dd className="text-sm text-white sm:text-right">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </motion.div>
              ) : (
                <motion.div
                  key="tab-box"
                  role="tabpanel"
                  data-testid="pdp-panel-box"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: EASE_CINEMATIC }}
                >
                  <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-300/35 bg-cyan-400/10 text-cyan-300">
                      <Package className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="font-serif-editorial text-3xl font-light text-white sm:text-[34px]">
                        In The Box
                      </h2>
                      <p className="text-xs text-slate-400">
                        Factory-sealed official EZVIZ retail package contents.
                      </p>
                    </div>
                  </div>

                  <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {profile.inTheBox.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#05080F]/65 px-4 py-3.5 text-sm text-slate-200"
                      >
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-400/10 text-cyan-300">
                          <Box className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Integrated EZVIZ Memory Card Storage Calculator (Auto-detects active camera bitrate) */}
          {showStorageCalculator ? (
            <div className="mt-10">
              <MemoryCardStorageCalculator
                key={resolvedProduct.shopifyHandle || resolvedProduct.id}
                product={resolvedProduct}
                catalogProducts={allProducts}
                onBrowseMemoryCards={() => onBackToProducts('memory-cards')}
              />
            </div>
          ) : null}
        </section>

        {/* 4. "YOU MAY ALSO LIKE" RELATED CAMERAS SECTION */}
        {relatedCameras.length > 0 ? (
          <section
            aria-labelledby="related-cameras-heading"
            className="mt-24 lg:mt-28"
          >
            <div className="mx-auto max-w-xl text-center">
              <h2
                id="related-cameras-heading"
                className="font-serif-editorial text-4xl font-light leading-[1.06] tracking-[-0.02em] sm:text-5xl"
              >
                <span className="text-white">Complete Your </span>
                <span className="text-slate-400/75">Security.</span>
              </h2>
              <p className="mt-3 text-sm text-slate-400">
                Pair your camera with complementary EZVIZ models engineered for
                seamless multi-zone protection.
              </p>
            </div>

            <div
              data-testid="pdp-related-grid"
              className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {relatedCameras.map((related, idx) => (
                <LuxuryShopProductCard
                  key={related.id}
                  product={related}
                  index={idx}
                  onInspect={onSelectProduct}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </article>
  );
}
