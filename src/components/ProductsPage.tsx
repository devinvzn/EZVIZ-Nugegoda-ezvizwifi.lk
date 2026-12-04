import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ChevronDown,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { Product, ProductCategory } from '../data/products';
import {
  filterAndSortShopProducts,
  mapProductCategoryToShopFilter,
  mapShopFilterToProductCategory,
  paginateShopProducts,
  SHOP_FILTER_TABS,
  SHOP_PAGE_SIZE,
  ShopFilterCategory,
  ShopSortOption,
} from '../utils/shopLogic';
import {
  LuxuryShopProductCard,
  LuxuryShopSkeletonCard,
} from './shop/LuxuryShopProductCard';
import { EASE_CINEMATIC, SPRING_SNAPPY } from './MotionPrimitives';

interface ProductsPageProps {
  products: Product[];
  selectedCategory: 'all' | ProductCategory;
  isLoading?: boolean;
  onSelectCategory: (category: 'all' | ProductCategory) => void;
  onBackHome: () => void;
  onInspectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onWhatsAppOrder: (title: string, message: string) => void;
}

const SORT_OPTIONS: ReadonlyArray<{ value: ShopSortOption; label: string }> = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' },
];

export function ProductsPage({
  products,
  selectedCategory,
  isLoading = false,
  onSelectCategory,
  onInspectProduct,
  onQuickAdd,
}: ProductsPageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeFilter, setActiveFilter] = useState<ShopFilterCategory>(() =>
    mapProductCategoryToShopFilter(selectedCategory)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<ShopSortOption>('featured');
  const [visibleCount, setVisibleCount] = useState(SHOP_PAGE_SIZE);

  // Sync external category navigation (e.g., Navbar Cameras or Footer category links)
  useEffect(() => {
    setActiveFilter(mapProductCategoryToShopFilter(selectedCategory));
  }, [selectedCategory]);

  // Reset pagination batch whenever filter, search, or sort changes
  useEffect(() => {
    setVisibleCount(SHOP_PAGE_SIZE);
  }, [activeFilter, searchQuery, sortBy]);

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

  const handleFilterSelect = (filterId: ShopFilterCategory) => {
    setActiveFilter(filterId);
    onSelectCategory(mapShopFilterToProductCategory(filterId));
  };

  const handleResetFilters = () => {
    setActiveFilter('all');
    setSearchQuery('');
    setSortBy('featured');
    setVisibleCount(SHOP_PAGE_SIZE);
    onSelectCategory('all');
  };

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + SHOP_PAGE_SIZE);
  };

  const isFiltered =
    activeFilter !== 'all' ||
    searchQuery.trim().length > 0 ||
    sortBy !== 'featured';

  return (
    <section
      aria-labelledby="shop-collection-heading"
      className="relative min-h-screen w-full overflow-x-hidden bg-[#05080F] text-white"
    >
      {/* Subtle dotted-grid architectural backdrop */}
      <div
        aria-hidden="true"
        className="luxury-dot-grid pointer-events-none absolute inset-0 opacity-65"
      />

      {/* Top atmospheric cyan/blue radial ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] overflow-hidden"
      >
        <div
          className="absolute left-1/2 -top-44 h-[520px] w-[760px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(34, 211, 238, 0.22) 0%, rgba(14, 165, 233, 0.09) 42%, transparent 74%)',
          }}
        />
        <div
          className="absolute -left-24 top-12 h-[340px] w-[340px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(56, 189, 248, 0.14) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute -right-24 top-20 h-[360px] w-[360px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1240px] px-4 pb-24 pt-24 sm:px-6 sm:pt-28 lg:px-8 lg:pb-28 lg:pt-28">
        {/* 1. COMPACT LUXURY PAGE HEADER */}
        <motion.header
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE_CINEMATIC }}
          className="mx-auto max-w-2xl text-center"
        >
          <h1
            id="shop-collection-heading"
            className="font-serif-editorial text-5xl font-light leading-[1.02] tracking-[-0.025em] sm:text-6xl lg:text-[62px]"
          >
            <span className="text-white">Smart Security </span>
            <span className="text-slate-400/75">Collection.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-[15px]">
            Explore authentic EZVIZ Wi-Fi, 4G, and Dual-Lens cameras engineered
            for 24/7 protection.
          </p>
        </motion.header>

        {/* 2. FLOATING GLASSMORPHISM FILTER & SEARCH BAR */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, delay: 0.1, ease: EASE_CINEMATIC }}
          className="mt-8 sm:mt-9"
        >
          <div className="rounded-[24px] border border-white/[0.1] bg-[#0A1120]/78 p-3.5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.09)] backdrop-blur-2xl sm:p-4">
            <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
              {/* Left: Category Filter Pills */}
              <div
                role="tablist"
                aria-label="Filter cameras by category"
                className="flex flex-wrap items-center gap-2"
              >
                {SHOP_FILTER_TABS.map((tab) => {
                  const isActive = activeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      data-testid={`shop-filter-${tab.id}`}
                      onClick={() => handleFilterSelect(tab.id)}
                      className={`inline-flex h-10 items-center justify-center rounded-full px-4 text-xs font-medium tracking-[0.01em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap ${
                        isActive
                          ? 'border border-cyan-300/60 bg-cyan-400/14 text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.55),inset_0_1px_0_rgba(165,243,252,0.28)]'
                          : 'border border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.07] hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Right: Minimalist Dark Search Input + Sort Dropdown */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative flex-1 sm:w-64 lg:w-[250px]">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search H8c Pro, H9c, C8W..."
                    aria-label="Search cameras by model name"
                    data-testid="shop-search-input"
                    className="h-10 w-full rounded-full border border-white/[0.1] bg-[#05080F]/75 pl-10 pr-9 text-xs text-white placeholder:text-slate-500 transition-colors duration-200 focus:border-cyan-300/60 focus:outline-none"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search query"
                      className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>

                <div className="relative sm:w-48">
                  <label htmlFor="shop-sort-select" className="sr-only">
                    Sort cameras
                  </label>
                  <select
                    id="shop-sort-select"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value as ShopSortOption)
                    }
                    data-testid="shop-sort-select"
                    className="h-10 w-full appearance-none rounded-full border border-white/[0.1] bg-[#05080F]/75 pl-4 pr-9 text-xs font-medium text-slate-200 transition-colors duration-200 hover:border-white/20 focus:border-cyan-300/60 focus:outline-none"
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
          </div>

          {/* Subtle Product Count Indicator */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1">
            <p
              data-testid="shop-product-count"
              className="text-xs text-slate-400 tabular-nums"
            >
              {isLoading ? (
                'Loading collection...'
              ) : filteredProducts.length === 0 ? (
                'Showing 0 cameras'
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
                  cameras
                </>
              ) : (
                <>
                  Showing{' '}
                  <span className="font-medium text-slate-200">
                    {filteredProducts.length}
                  </span>{' '}
                  {filteredProducts.length === 1 ? 'camera' : 'cameras'}
                </>
              )}
            </p>

            {isFiltered && !isLoading ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300/90 transition-colors hover:text-cyan-200"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset filters
              </button>
            ) : null}
          </div>
        </motion.div>

        {/* 3. LUXURY PRODUCT GRID / LOADING SKELETONS / EMPTY STATE */}
        <div className="mt-7">
          {isLoading ? (
            <div
              data-testid="shop-loading-grid"
              aria-busy="true"
              aria-label="Loading EZVIZ cameras"
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {Array.from({ length: 6 }).map((_, idx) => (
                <LuxuryShopSkeletonCard key={`skeleton-${idx}`} />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <motion.div
              data-testid="shop-empty-state"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_CINEMATIC }}
              className="mx-auto max-w-lg rounded-[28px] border border-white/[0.1] bg-[#0A1120]/75 px-8 py-14 text-center shadow-[0_24px_60px_-24px_rgba(0,0,0,0.88)] backdrop-blur-2xl"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-400/10 text-cyan-300">
                <Search className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-serif-editorial text-3xl font-light text-white">
                No Matching Cameras
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                We couldn&apos;t find any EZVIZ models matching your current
                filter or search query. Clear your filters to view the full
                collection.
              </p>
              <motion.button
                type="button"
                onClick={handleResetFilters}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                data-testid="shop-reset-filters-btn"
                className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-full border border-cyan-300/55 bg-cyan-400/14 px-6 text-xs font-semibold text-white shadow-[0_0_28px_-6px_rgba(34,211,238,0.5)] transition-colors hover:bg-cyan-300 hover:text-[#05080F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Filters
              </motion.button>
            </motion.div>
          ) : (
            <>
              <div
                data-testid="shop-product-grid"
                className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
              >
                {visible.map((product, index) => (
                  <LuxuryShopProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    onInspect={onInspectProduct}
                    onQuickAdd={onQuickAdd}
                  />
                ))}
              </div>

              {/* 4. GLOWING "LOAD MORE CAMERAS" PAGINATION */}
              {hasMore ? (
                <div className="mt-14 flex flex-col items-center gap-3 text-center">
                  <motion.button
                    type="button"
                    onClick={handleLoadMore}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    transition={SPRING_SNAPPY}
                    data-testid="shop-load-more-btn"
                    className="group relative inline-flex h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full border border-cyan-300/55 bg-cyan-400/12 px-8 text-sm font-medium text-white shadow-[0_0_38px_-8px_rgba(34,211,238,0.58),inset_0_1px_0_rgba(165,243,252,0.3)] transition-all duration-300 hover:border-cyan-200 hover:bg-cyan-300 hover:text-[#05080F] hover:shadow-[0_0_46px_-4px_rgba(34,211,238,0.75)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                  >
                    <Sparkles
                      className="h-4 w-4 text-cyan-300 transition-colors group-hover:text-[#05080F]"
                      aria-hidden="true"
                    />
                    <span>Load More Cameras</span>
                  </motion.button>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {remainingCount} more{' '}
                    {remainingCount === 1 ? 'model' : 'models'} available in
                    this collection
                  </p>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
