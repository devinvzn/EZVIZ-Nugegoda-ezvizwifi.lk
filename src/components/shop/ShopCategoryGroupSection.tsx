import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { Product } from '../../data/products';
import {
  SHOP_GROUP_PREVIEW_LIMIT,
  ShopCategoryGroupId,
  ShopProductGroup,
} from '../../utils/shopLogic';
import { LuxuryShopProductCard } from './LuxuryShopProductCard';

interface ShopCategoryGroupSectionProps {
  group: ShopProductGroup;
  sectionIndex: number;
  isGroupedOverview: boolean;
  isExpanded: boolean;
  forceShowAll?: boolean;
  onToggleExpand?: (groupId: ShopCategoryGroupId) => void;
  onFocusCategory?: (groupId: ShopCategoryGroupId) => void;
  onInspectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function ShopCategoryGroupSection({
  group,
  sectionIndex,
  isGroupedOverview,
  isExpanded,
  forceShowAll = false,
  onToggleExpand,
  onFocusCategory,
  onInspectProduct,
  onQuickAdd,
}: ShopCategoryGroupSectionProps) {
  const { meta, products, inStockCount, outOfStockCount } = group;
  const totalCount = products.length;
  const headingId = `shop-group-heading-${meta.id}`;

  const canCollapse =
    isGroupedOverview &&
    !forceShowAll &&
    totalCount > SHOP_GROUP_PREVIEW_LIMIT;

  const displayedProducts =
    canCollapse && !isExpanded
      ? products.slice(0, SHOP_GROUP_PREVIEW_LIMIT)
      : products;

  const hiddenCount = Math.max(0, totalCount - displayedProducts.length);

  return (
    <section
      id={`shop-section-${meta.id}`}
      aria-labelledby={headingId}
      data-testid={`shop-category-section-${meta.id}`}
      className={
        sectionIndex > 0
          ? 'border-t border-white/[0.08] pt-12 sm:pt-14'
          : 'pt-2'
      }
    >
      {/* Category Section Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h2
            id={headingId}
            className="font-serif-editorial text-2xl font-light leading-[1.12] tracking-[-0.02em] text-white text-balance sm:text-[32px]"
          >
            {meta.titlePrimary}{' '}
            <span className="text-slate-400">{meta.titleAccent}</span>
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
            {meta.description}
          </p>
        </div>

        {/* Clean Unboxed Metadata + Optional Category Drill-Down */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 sm:shrink-0 sm:justify-end">
          <div
            data-testid={`shop-group-meta-${meta.id}`}
            className="flex items-center gap-2 text-xs text-slate-400 tabular-nums whitespace-nowrap"
          >
            {inStockCount > 0 ? (
              <span className="font-medium text-cyan-300/90">
                {inStockCount} in stock
              </span>
            ) : (
              <span className="text-slate-400">Currently restocking</span>
            )}
            {outOfStockCount > 0 && inStockCount > 0 ? (
              <>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span>{totalCount} total</span>
              </>
            ) : null}
          </div>

          {isGroupedOverview && onFocusCategory ? (
            <>
              <span
                aria-hidden="true"
                className="hidden h-3 w-px bg-white/[0.12] sm:inline-block"
              />
              <button
                type="button"
                onClick={() => onFocusCategory(meta.id)}
                data-testid={`shop-focus-category-${meta.id}`}
                className="group inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors duration-200 hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap shrink-0"
              >
                <span>View {meta.fullTitle}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Sequential 3-Column Product Grid for this Category */}
      <div
        data-testid={`shop-group-grid-${meta.id}`}
        className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        {displayedProducts.map((product, index) => (
          <LuxuryShopProductCard
            key={product.id}
            product={product}
            index={index}
            onInspect={onInspectProduct}
            onQuickAdd={onQuickAdd}
          />
        ))}
      </div>

      {/* Per-Section Expand / Collapse Control when > 6 items in Grouped Overview */}
      {canCollapse && onToggleExpand ? (
        <div className="mt-7 flex justify-center">
          <button
            type="button"
            onClick={() => onToggleExpand(meta.id)}
            data-testid={`shop-group-toggle-${meta.id}`}
            aria-expanded={isExpanded}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.03] px-5 text-xs font-medium text-slate-200 transition-colors duration-200 hover:border-cyan-300/45 hover:bg-cyan-400/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                <span>Show fewer {meta.fullTitle}</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                <span>
                  Show {hiddenCount} more in {meta.fullTitle}
                </span>
              </>
            )}
          </button>
        </div>
      ) : null}
    </section>
  );
}
