import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ChevronRight,
  MessageCircle,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  Product,
  ProductCategory,
  PRODUCTS,
  STORE_INFO,
} from '../data/products';
import {
  filterAndSortProducts,
  formatLKR,
  SortOption,
} from '../utils/storeLogic';
import { ProductCard } from './ProductCard';
import {
  EASE_CINEMATIC,
  ScrollReveal,
  SPRING_SNAPPY,
} from './MotionPrimitives';

interface ProductsPageProps {
  products?: Product[];
  selectedCategory: 'all' | ProductCategory;
  onSelectCategory: (category: 'all' | ProductCategory) => void;
  onBackHome: () => void;
  onInspectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onWhatsAppOrder: (title: string, message: string) => void;
}

export function ProductsPage({
  products = PRODUCTS,
  selectedCategory,
  onSelectCategory,
  onBackHome,
  onInspectProduct,
  onQuickAdd,
  onWhatsAppOrder,
}: ProductsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [bestSellersOnly, setBestSellersOnly] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    for (const p of products) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, [products]);

  const visibleProducts = useMemo(() => {
    const filtered = filterAndSortProducts(products, {
      category: selectedCategory,
      query: searchQuery,
      sort: sortBy,
    });
    return bestSellersOnly ? filtered.filter((p) => p.isBestSeller) : filtered;
  }, [products, selectedCategory, searchQuery, sortBy, bestSellersOnly]);

  const activeCategoryLabel =
    CATEGORY_OPTIONS.find((c) => c.id === selectedCategory)?.label ??
    'All Products';

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    searchQuery.trim().length > 0 ||
    bestSellersOnly;

  const resetAllFilters = () => {
    onSelectCategory('all');
    setSearchQuery('');
    setBestSellersOnly(false);
    setSortBy('featured');
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 px-4 py-8 sm:px-6 lg:space-y-10 lg:px-8 lg:py-10">
      {/* Dedicated Products Page Header Banner */}
      <section aria-labelledby="products-page-heading">
        <ScrollReveal
          direction="up"
          distance={18}
          duration={0.5}
          className="glass-panel rounded-3xl p-6 sm:p-8 lg:p-10"
        >
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-[#475569]"
          >
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1 text-[#0F52BA] hover:underline underline-offset-4"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
            <span className="text-[#0F172A]">Products</span>
            {selectedCategory !== 'all' ? (
              <>
                <ChevronRight
                  className="h-3.5 w-3.5 text-[#94A3B8]"
                  aria-hidden="true"
                />
                <span className="text-[#0F172A]">{activeCategoryLabel}</span>
              </>
            ) : null}
          </nav>

          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h1
                id="products-page-heading"
                className="font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl"
              >
                {selectedCategory === 'all'
                  ? 'Original EZVIZ Products Catalog'
                  : activeCategoryLabel}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                Every model is genuine factory-sealed EZVIZ hardware stocked in
                Nugegoda with 2-year local warranty. Open any item to bundle
                endurance MicroSD storage or book Colombo installation.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onWhatsAppOrder(
                    'EZVIZ Camera Selection Help',
                    `Hi ${STORE_INFO.brandName} (${STORE_INFO.domain}), please recommend the best EZVIZ cameras for my property.`
                  )
                }
                className="glass-whatsapp-btn inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-all whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Need Model Advice? WhatsApp Us</span>
              </button>
            </div>
          </div>

          {/* Search, Sort & Filter Toolbar */}
          <div className="mt-7 flex flex-col gap-3 border-t border-[#0F172A]/8 pt-6 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <label htmlFor="products-search" className="sr-only">
                  Search EZVIZ cameras, smart locks, doorphones, and NVRs
                </label>
                <input
                  id="products-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search H8c, 4G, PoE, H90, DL50 Lock, HP7, X6 NVR..."
                  className="glass-subtle min-h-[42px] w-full rounded-xl pl-10 pr-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0F52BA] focus:bg-white/90 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => setBestSellersOnly((prev) => !prev)}
                aria-pressed={bestSellersOnly}
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                  bestSellersOnly
                    ? 'bg-[#0F52BA] text-white shadow-sm'
                    : 'glass-subtle text-[#334155] hover:bg-white/85 hover:text-[#0F172A]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Best Sellers Only</span>
              </button>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
              <p className="font-mono text-xs font-medium text-[#475569] tabular-nums whitespace-nowrap">
                Showing {visibleProducts.length} of {products.length} models
              </p>

              <label htmlFor="products-sort" className="sr-only">
                Sort EZVIZ products
              </label>
              <select
                id="products-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="glass-subtle min-h-[42px] w-full rounded-xl pl-3.5 pr-8 text-xs font-semibold text-[#0F172A] focus:border-[#0F52BA] focus:bg-white/90 focus:outline-none sm:w-auto"
              >
                <option value="featured">Sort: Best-Selling</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter EZVIZ catalog by category"
            className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0"
          >
            {CATEGORY_OPTIONS.map((cat) => {
              const active = selectedCategory === cat.id;
              const count = categoryCounts[cat.id] ?? 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`relative min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-white'
                      : 'glass-subtle text-[#334155] hover:bg-white/85 hover:text-[#0F172A]'
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="catalog-active-category"
                      transition={SPRING_SNAPPY}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-xl bg-[#0F172A] shadow-sm"
                    />
                  ) : null}
                  <span className="relative z-10">{cat.label}</span>
                  <span
                    className={`relative z-10 ml-1.5 font-mono text-[11px] tabular-nums ${
                      active ? 'text-slate-300' : 'text-[#64748B]'
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </ScrollReveal>
      </section>

      {/* Full Product Catalog Grid */}
      <section aria-label="Product results">
        {visibleProducts.length === 0 ? (
          <ScrollReveal className="glass-panel rounded-3xl px-6 py-16 text-center">
            <p className="text-base font-semibold text-[#0F172A]">
              No EZVIZ models match your current filter
            </p>
            <p className="mt-1.5 text-sm text-[#475569]">
              Try clearing your search term or viewing all official EZVIZ
              categories.
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetAllFilters}
                className="glass-primary-btn mt-5 inline-flex min-h-[42px] items-center justify-center rounded-xl px-5 py-2 text-sm font-semibold text-white"
              >
                Show All {products.length} Products
              </button>
            ) : null}
          </ScrollReveal>
        ) : (
          <div
            key={`${selectedCategory}-${sortBy}-${bestSellersOnly}`}
            data-testid="products-page-grid"
            className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visibleProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min((index % 6) * 0.045, 0.24),
                  ease: EASE_CINEMATIC,
                }}
                className="h-full"
              >
                <ProductCard
                  product={product}
                  onInspect={onInspectProduct}
                  onQuickAdd={onQuickAdd}
                  onWhatsAppOrder={onWhatsAppOrder}
                />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Bottom Showroom & Custom Package Consultation Bar */}
      <section aria-label="Custom multi-camera package advice">
        <ScrollReveal className="glass-panel flex flex-col justify-between gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-xs font-semibold text-[#0F52BA]">
              {STORE_INFO.brandName} · Free Colombo Delivery Over{' '}
              {formatLKR(STORE_INFO.freeDeliveryThreshold)}
            </p>
            <h2 className="mt-1 text-lg font-bold text-[#0F172A]">
              Planning a 3–8 camera home or commercial setup?
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Send us your gate or shop layout on WhatsApp for a tailored
              multi-camera quotation and same-week Nugegoda installation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackHome}
              className="glass-subtle inline-flex min-h-[42px] items-center justify-center rounded-xl px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-white/90 whitespace-nowrap"
            >
              Back to Home
            </button>
            <button
              type="button"
              onClick={() =>
                onWhatsAppOrder(
                  'Custom Multi-Camera Quote Request',
                  `Hi ${STORE_INFO.brandName} (${STORE_INFO.domain}), I need a custom quotation for a multi-camera EZVIZ setup with installation.`
                )
              }
              className="glass-primary-btn inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-5 py-2 text-xs font-semibold text-white whitespace-nowrap"
            >
              <span>Request Custom Quote</span>
            </button>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
