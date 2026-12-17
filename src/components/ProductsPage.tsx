import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutGroup,
  motion,
  useReducedMotion,
} from 'motion/react';
import {
  ChevronDown,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import { Product, ProductCategory } from '../data/products';
import {
  DEFAULT_SHOPIFY_STORE_DOMAIN,
  ShopifyStoreStatus,
} from '../shopify/shopifyUtils';
import {
  DEFAULT_SHOP_SORT,
  filterAndSortShopProducts,
  getShopCategorySectionMeta,
  groupShopProductsByCategory,
  isProductAvailable,
  mapProductCategoryToShopFilter,
  mapShopFilterToProductCategory,
  paginateShopProducts,
  SHOP_FILTER_TABS,
  SHOP_PAGE_SIZE,
  ShopCategoryGroupId,
  ShopFilterCategory,
  ShopProductGroup,
  ShopSortOption,
  shouldTriggerCatalogFetchOnMount,
} from '../utils/shopLogic';
import { scrollToTopInstant } from '../utils/storeLogic';
import { LuxuryShopSkeletonCard } from './shop/LuxuryShopProductCard';
import { ShopCategoryGroupSection } from './shop/ShopCategoryGroupSection';
import { FeaturedOfferHero } from './shop/FeaturedOfferHero';
import { EASE_CINEMATIC, SPRING_SNAPPY } from './MotionPrimitives';

interface ProductsPageProps {
  products: Product[];
  selectedCategory: 'all' | ProductCategory;
  isLoading?: boolean;
  shopifyStatus?: ShopifyStoreStatus;
  onEnsureCatalog?: () => void;
  onRetrySync?: () => void;
  onSelectCategory: (category: 'all' | ProductCategory) => void;
  onBackHome: () => void;
  onInspectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onWhatsAppOrder: (title: string, message: string) => void;
}

const SORT_OPTIONS: ReadonlyArray<{ value: ShopSortOption; label: string }> = [
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
];

export function ProductsPage({
  products,
  selectedCategory,
  isLoading = false,
  shopifyStatus,
  onEnsureCatalog,
  onRetrySync,
  onSelectCategory,
  onInspectProduct,
  onQuickAdd,
}: ProductsPageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeFilter, setActiveFilter] = useState<ShopFilterCategory>(() =>
    mapProductCategoryToShopFilter(selectedCategory)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<ShopSortOption>(DEFAULT_SHOP_SORT);
  const [visibleCount, setVisibleCount] = useState(SHOP_PAGE_SIZE);
  const [expandedGroups, setExpandedGroups] = useState<
    Partial<Record<ShopCategoryGroupId, boolean>>
  >({});
  const attemptedFetchRouteKeyRef = useRef<string | null>(null);
  const ensureCatalogRef = useRef(onEnsureCatalog ?? onRetrySync);
  ensureCatalogRef.current = onEnsureCatalog ?? onRetrySync;

  // Immediate mount & route-category sync: snap to top and ensure catalog fetch starts without waiting for scroll
  useEffect(() => {
    setActiveFilter(mapProductCategoryToShopFilter(selectedCategory));
    scrollToTopInstant();

    const routeKey = String(selectedCategory);
    const hasAttemptedForRoute = attemptedFetchRouteKeyRef.current === routeKey;
    if (
      shouldTriggerCatalogFetchOnMount({
        productCount: products.length,
        isLoading,
        hasAttemptedForRoute,
      })
    ) {
      attemptedFetchRouteKeyRef.current = routeKey;
      ensureCatalogRef.current?.();
    }
  }, [selectedCategory, products.length, isLoading]);

  // Reset pagination & expanded sections whenever filter, search, or sort changes
  useEffect(() => {
    setVisibleCount(SHOP_PAGE_SIZE);
    setExpandedGroups({});
  }, [activeFilter, searchQuery, sortBy]);

  const isGroupedOverview = activeFilter === 'all';
  const hasActiveSearch = searchQuery.trim().length > 0;

  const groupedSections = useMemo(
    () =>
      isGroupedOverview
        ? groupShopProductsByCategory(products, {
            query: searchQuery,
            sort: sortBy,
          })
        : [],
    [isGroupedOverview, products, searchQuery, sortBy]
  );

  const filteredProducts = useMemo(
    () =>
      filterAndSortShopProducts(products, {
        filter: activeFilter,
        query: searchQuery,
        sort: sortBy,
      }),
    [products, activeFilter, searchQuery, sortBy]
  );

  const { visible, hasMore, remainingCount } = useMemo(
    () => paginateShopProducts(filteredProducts, visibleCount),
    [filteredProducts, visibleCount]
  );

  const focusedSingleGroup = useMemo<ShopProductGroup | null>(() => {
    if (isGroupedOverview || visible.length === 0) return null;
    let inStockCount = 0;
    for (const item of filteredProducts) {
      if (isProductAvailable(item)) inStockCount += 1;
    }
    return {
      meta: getShopCategorySectionMeta(activeFilter),
      products: visible,
      inStockCount,
      outOfStockCount: filteredProducts.length - inStockCount,
    };
  }, [isGroupedOverview, activeFilter, visible, filteredProducts]);

  const handleFilterSelect = (filterId: ShopFilterCategory) => {
    setActiveFilter(filterId);
    onSelectCategory(mapShopFilterToProductCategory(filterId));
  };

  const handleToggleGroupExpand = (groupId: ShopCategoryGroupId) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const handleResetFilters = () => {
    setActiveFilter('all');
    setSearchQuery('');
    setSortBy(DEFAULT_SHOP_SORT);
    setVisibleCount(SHOP_PAGE_SIZE);
    setExpandedGroups({});
    onSelectCategory('all');
  };

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + SHOP_PAGE_SIZE);
  };

  const isFiltered =
    activeFilter !== 'all' ||
    hasActiveSearch ||
    sortBy !== DEFAULT_SHOP_SORT;

  return (
    <section
      aria-labelledby="shop-collection-heading"
      className="relative min-h-screen w-full overflow-x-hidden bg-[#05080F] text-white"
    >
      {/* Subtle dotted-grid architectural backdrop */}
      <div
        aria-hidden="true"
        className="luxury-dot-grid pointer-events-none absolute inset-0 opacity-60"
      />

      {/* 1. COMPACT LUXURY DARK FEATURED OFFER HERO (DYNAMIC SHOPIFY OFFERS) */}
      <FeaturedOfferHero
        products={products}
        isLoading={isLoading}
        onInspectProduct={onInspectProduct}
      />

      <div className="relative z-10 mx-auto max-w-[1240px] px-4 pb-24 pt-1 sm:px-6 lg:px-8 lg:pb-28">
        {/* 2. FLOATING GLASSMORPHISM CATEGORY FILTER BAR WITH SLIDING layoutId PILL */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: EASE_CINEMATIC }}
        >
          <div className="rounded-[24px] border border-white/[0.1] bg-[#0A1120]/78 p-3 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.09)] backdrop-blur-2xl sm:p-3.5">
            <LayoutGroup id="shop-filter-tabs">
              <div
                role="tablist"
                aria-label="Filter products by category"
                className="no-scrollbar -mx-1 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-1 py-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:py-0"
              >
                {SHOP_FILTER_TABS.map((tab) => {
                  const isActive = activeFilter === tab.id;
                  return (
                    <motion.button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      data-testid={`shop-filter-${tab.id}`}
                      onClick={() => handleFilterSelect(tab.id)}
                      whileTap={
                        prefersReducedMotion ? undefined : { scale: 0.96 }
                      }
                      transition={SPRING_SNAPPY}
                      className={`relative inline-flex h-9 shrink-0 items-center justify-center rounded-full px-3 text-[12px] font-medium tracking-[0.01em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap ${
                        isActive
                          ? 'text-white'
                          : 'border border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.07] hover:text-white'
                      }`}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="shop-active-filter-pill"
                          data-testid="shop-active-filter-indicator"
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
                          className="absolute inset-0 rounded-full border border-cyan-300/65 bg-cyan-400/16 shadow-[0_0_26px_-4px_rgba(34,211,238,0.6),inset_0_1px_0_rgba(165,243,252,0.32)]"
                        />
                      ) : null}
                      <span className="relative z-10">{tab.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* Product Count Indicator + Reset + Sort Controls Row */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="flex flex-wrap items-center gap-3">
              <p
                data-testid="shop-product-count"
                className="text-xs text-slate-400 tabular-nums"
              >
                {isLoading && products.length === 0 ? (
                  'Loading collection...'
                ) : filteredProducts.length === 0 ? (
                  'Showing 0 products'
                ) : isGroupedOverview ? (
                  <>
                    Showing{' '}
                    <span className="font-medium text-slate-200">
                      {filteredProducts.length}
                    </span>{' '}
                    {filteredProducts.length === 1 ? 'product' : 'products'}{' '}
                    across{' '}
                    <span className="font-medium text-slate-200">
                      {groupedSections.length}
                    </span>{' '}
                    {groupedSections.length === 1 ? 'category' : 'categories'}
                  </>
                ) : visible.length < filteredProducts.length ? (
                  <>
                    Showing{' '}
                    <span className="font-medium text-slate-200">
                      {visible.length}
                    </span>{' '}
                    of{' '}
                    <span className="font-medium text-slate-200">
                      {filteredProducts.length}
                    </span>{' '}
                    products
                  </>
                ) : (
                  <>
                    Showing{' '}
                    <span className="font-medium text-slate-200">
                      {filteredProducts.length}
                    </span>{' '}
                    {filteredProducts.length === 1 ? 'product' : 'products'}
                  </>
                )}
              </p>

              {isFiltered && !isLoading ? (
                <motion.button
                  type="button"
                  onClick={handleResetFilters}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                  transition={SPRING_SNAPPY}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300/90 transition-colors hover:text-cyan-200"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Reset filters
                </motion.button>
              ) : null}
            </div>

            {/* Compact Dark Glass Search Input + Sort Dropdown */}
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-2.5">
              <div className="group relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-[#00d4ff]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search H8c Pro, H80x..."
                  aria-label="Search EZVIZ products"
                  data-testid="shop-search-input"
                  className="h-9 w-full rounded-full border border-white/[0.1] bg-[#0A1120]/80 pl-9 pr-8 text-xs text-white placeholder:text-slate-400/80 backdrop-blur-xl transition-all duration-200 hover:border-white/20 focus:border-[#00d4ff]/65 focus:shadow-[0_0_20px_-6px_rgba(0,212,255,0.4)] focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    data-testid="shop-search-clear"
                    className="absolute right-1.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div className="relative w-full sm:w-48">
                <label htmlFor="shop-sort-select" className="sr-only">
                  Sort products
                </label>
                <select
                  id="shop-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as ShopSortOption)}
                  data-testid="shop-sort-select"
                  className="h-9 w-full appearance-none rounded-full border border-white/[0.1] bg-[#0A1120]/80 pl-4 pr-9 text-xs font-medium text-slate-200 backdrop-blur-xl transition-colors duration-200 hover:border-white/20 focus:border-cyan-300/60 focus:outline-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                      className="bg-[#081020] text-white"
                    >
                      Sort: {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* 3. LUXURY PRODUCT GRID / SHIMMER SKELETONS / EMPTY STATE WITH MOUNT TRANSITIONS */}
        <div className="mt-7">
          {isLoading && products.length === 0 ? (
            <div
              data-testid="shop-loading-grid"
              aria-busy="true"
              aria-label="Loading EZVIZ cameras"
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {Array.from({ length: 6 }).map((_, idx) => (
                <LuxuryShopSkeletonCard key={`skeleton-${idx}`} index={idx} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <motion.div
              key="shopify-empty-or-disconnected"
              data-testid={
                shopifyStatus?.connected
                  ? 'shop-store-empty-state'
                  : 'shop-shopify-connect-state'
              }
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.98 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: EASE_CINEMATIC }}
              className="mx-auto max-w-xl rounded-[28px] border border-white/[0.1] bg-[#0A1120]/78 px-8 py-14 text-center shadow-[0_24px_60px_-24px_rgba(0,0,0,0.88)] backdrop-blur-2xl"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-cyan-300/35 bg-cyan-400/12 text-cyan-300">
                <Store className="h-5 w-5" aria-hidden="true" />
              </div>

              {shopifyStatus?.connected ? (
                <>
                  <h2 className="mt-5 font-serif-editorial text-3xl font-light text-white">
                    No Published Products Yet
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    Connected live to{' '}
                    <span className="font-medium text-white">
                      {shopifyStatus.shopName || 'your Shopify store'}
                    </span>{' '}
                    (
                    <span className="font-mono text-xs text-cyan-200">
                      {shopifyStatus.storeDomain || DEFAULT_SHOPIFY_STORE_DOMAIN}
                    </span>
                    ), but Shopify returned 0 published products for this
                    Storefront channel.
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    In Shopify Admin → Products, set your products to Active and
                    publish them to your Headless / Storefront API sales
                    channel, then click Refresh Catalog.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="mt-5 font-serif-editorial text-3xl font-light text-white">
                    Connect Your Shopify Storefront
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                    {shopifyStatus?.error
                      ? shopifyStatus.error
                      : `Set your public Storefront API access token in SHOPIFY_STOREFRONT_ACCESS_TOKEN (or VITE_SHOPIFY_STOREFRONT_TOKEN) to load live products, LKR pricing, and inventory from ${
                          shopifyStatus?.storeDomain ||
                          DEFAULT_SHOPIFY_STORE_DOMAIN
                        }.`}
                  </p>
                </>
              )}

              {onRetrySync ? (
                <motion.button
                  type="button"
                  onClick={onRetrySync}
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                  transition={SPRING_SNAPPY}
                  data-testid="shop-retry-sync-btn"
                  className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-full border border-cyan-300/55 bg-cyan-400/14 px-6 text-xs font-semibold text-white shadow-[0_0_28px_-6px_rgba(34,211,238,0.5)] transition-colors hover:bg-cyan-300 hover:text-[#05080F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  {shopifyStatus?.connected ? 'Refresh Catalog' : 'Retry Store Sync'}
                </motion.button>
              ) : null}
            </motion.div>
          ) : visible.length === 0 ? (
            <motion.div
              key="empty-state"
              data-testid="shop-empty-state"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: EASE_CINEMATIC }}
              className="mx-auto max-w-lg rounded-[28px] border border-white/[0.1] bg-[#0A1120]/75 px-8 py-14 text-center shadow-[0_24px_60px_-24px_rgba(0,0,0,0.88)] backdrop-blur-2xl"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-400/10 text-cyan-300">
                <Search className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-serif-editorial text-3xl font-light text-white">
                No Matching Products
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                {activeFilter === 'memory-cards' && !hasActiveSearch
                  ? 'No Kingston or Lexar memory cards are currently published to the storefront catalog. Clear your filter to browse all available products.'
                  : "We couldn't find any products matching your current filter or search query. Clear your filters to view the full collection."}
              </p>
              <motion.button
                type="button"
                onClick={handleResetFilters}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                transition={SPRING_SNAPPY}
                data-testid="shop-reset-filters-btn"
                className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-full border border-cyan-300/55 bg-cyan-400/14 px-6 text-xs font-semibold text-white shadow-[0_0_28px_-6px_rgba(34,211,238,0.5)] transition-colors hover:bg-cyan-300 hover:text-[#05080F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Filters
              </motion.button>
            </motion.div>
          ) : isGroupedOverview ? (
            <div
              data-testid="shop-grouped-catalog"
              className="space-y-12 sm:space-y-14"
            >
              {groupedSections.map((group, sectionIndex) => (
                <ShopCategoryGroupSection
                  key={group.meta.id}
                  group={group}
                  sectionIndex={sectionIndex}
                  isGroupedOverview={true}
                  isExpanded={Boolean(expandedGroups[group.meta.id])}
                  forceShowAll={hasActiveSearch}
                  onToggleExpand={handleToggleGroupExpand}
                  onFocusCategory={(categoryId) =>
                    handleFilterSelect(categoryId)
                  }
                  onInspectProduct={onInspectProduct}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
          ) : focusedSingleGroup ? (
            <div data-testid="shop-product-grid">
              <ShopCategoryGroupSection
                group={focusedSingleGroup}
                sectionIndex={0}
                isGroupedOverview={false}
                isExpanded={true}
                forceShowAll={true}
                onInspectProduct={onInspectProduct}
                onQuickAdd={onQuickAdd}
              />

              {/* 4. GLOWING "LOAD MORE PRODUCTS" BUTTON WITH TACTILE SPRING PRESS */}
              {hasMore ? (
                <div className="mt-14 flex flex-col items-center gap-3 text-center">
                  <motion.button
                    type="button"
                    onClick={handleLoadMore}
                    whileHover={
                      prefersReducedMotion ? undefined : { scale: 1.03, y: -1 }
                    }
                    whileTap={
                      prefersReducedMotion ? undefined : { scale: 0.94 }
                    }
                    transition={SPRING_SNAPPY}
                    data-testid="shop-load-more-btn"
                    className="group relative inline-flex h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full border border-cyan-300/55 bg-cyan-400/12 px-8 text-sm font-medium text-white shadow-[0_0_38px_-8px_rgba(34,211,238,0.58),inset_0_1px_0_rgba(165,243,252,0.3)] transition-colors duration-300 hover:border-cyan-200 hover:bg-cyan-300 hover:text-[#05080F] hover:shadow-[0_0_46px_-4px_rgba(34,211,238,0.75)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                  >
                    <Sparkles
                      className="h-4 w-4 text-cyan-300 transition-transform duration-300 group-hover:rotate-12 group-hover:text-[#05080F]"
                      aria-hidden="true"
                    />
                    <span>Load More Products</span>
                  </motion.button>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {remainingCount} more{' '}
                    {remainingCount === 1 ? 'product' : 'products'} available in
                    this category
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
