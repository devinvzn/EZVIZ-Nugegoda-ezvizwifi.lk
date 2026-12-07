import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Search, ShieldCheck, X } from 'lucide-react';
import { Product } from '../data/products';
import { searchHeaderProducts } from '../utils/headerNavLogic';
import { formatShopRs, getShopCategoryTag, isProductAvailable } from '../utils/shopLogic';
import {
  CHRISTMAS_SALE_CONFIG,
  ENABLE_CHRISTMAS_SALE,
} from '../config/seasonal';
import { resolveProductChristmasDeal } from '../utils/christmasSaleLogic';
import { EASE_CINEMATIC } from './MotionPrimitives';

interface HeaderQuickSearchModalProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onBrowseAll: () => void;
}

export function HeaderQuickSearchModal({
  open,
  products,
  onClose,
  onSelectProduct,
  onBrowseAll,
}: HeaderQuickSearchModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo(
    () => searchHeaderProducts(products, query, 8),
    [products, query]
  );

  const hasQuery = query.trim().length > 0;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="header-search-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Quick search EZVIZ products"
          data-testid="header-search-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-20 sm:pt-24"
        >
          {/* Blurred obsidian backdrop */}
          <div
            aria-hidden="true"
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />

          {/* Glassmorphic Quick-Search Panel */}
          <motion.div
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: -12, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? undefined
                : { opacity: 0, y: -8, scale: 0.98 }
            }
            transition={{ duration: 0.18, ease: EASE_CINEMATIC }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[24px] border border-[#13b5c4]/30 bg-[#050A12]/96 text-white shadow-[0_32px_90px_-16px_rgba(0,0,0,0.95),0_0_48px_-14px_rgba(0,212,255,0.22),inset_0_1px_0_rgba(165,243,252,0.16)] backdrop-blur-2xl"
          >
            {/* Subtle top cyan hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#00d4ff]/55 to-transparent"
            />

            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5 sm:px-5">
              <Search
                className="h-4 w-4 shrink-0 text-[#00d4ff]"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                inputMode="search"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search EZVIZ products by title or model (e.g. H8c Pro, H80x, HP7)..."
                aria-label="Search EZVIZ products by title or model number"
                data-testid="header-quick-search-input"
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-400/80 focus:outline-none"
              />
              {hasQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear quick search"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick search"
                data-testid="header-search-close"
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-white/12 bg-white/[0.05] px-2.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-cyan-300/50 hover:text-white"
              >
                <span className="hidden sm:inline font-mono text-[10px] text-slate-400">
                  ESC
                </span>
                <X className="h-3.5 w-3.5 sm:hidden" aria-hidden="true" />
              </button>
            </div>

            {/* Live Shopify Results List */}
            <div className="max-h-[min(60vh,430px)] overflow-y-auto px-3 py-3 sm:px-4">
              <div className="mb-2 flex items-center justify-between px-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#00d4ff]/85">
                  {hasQuery
                    ? `${results.length} ${results.length === 1 ? 'Matching Model' : 'Matching Models'}`
                    : 'Popular In-Stock Models'}
                </p>
                {hasQuery ? (
                  <span className="text-[11px] text-slate-400">
                    Live Shopify Catalog
                  </span>
                ) : null}
              </div>

              {results.length > 0 ? (
                <ul
                  role="listbox"
                  aria-label="Matching EZVIZ products"
                  data-testid="header-search-results"
                  className="space-y-1"
                >
                  {results.map((product) => {
                    const available = isProductAvailable(product);
                    const deal = resolveProductChristmasDeal(product);
                    const showDeal = ENABLE_CHRISTMAS_SALE && deal.isDiscounted;
                    return (
                      <li key={product.id} role="option" aria-selected={false}>
                        <button
                          type="button"
                          data-testid={`header-search-result-${product.id}`}
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="group flex w-full items-center gap-3.5 rounded-2xl border border-transparent bg-white/[0.015] px-3 py-2.5 text-left transition-all duration-150 hover:border-[#13b5c4]/35 hover:bg-cyan-400/[0.08] focus-visible:outline-2 focus-visible:outline-cyan-300"
                        >
                          {/* Product Thumbnail */}
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-[#08101E] p-1.5">
                            {product.image ? (
                              <img
                                src={product.image}
                                alt=""
                                aria-hidden="true"
                                referrerPolicy="no-referrer"
                                loading="lazy"
                                className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                              />
                            ) : (
                              <ShieldCheck
                                className="h-5 w-5 text-cyan-300/70"
                                aria-hidden="true"
                              />
                            )}
                          </div>

                          {/* Title, Category & SKU */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-xs font-medium text-white group-hover:text-cyan-100 sm:text-[13px]">
                                {product.name}
                              </p>
                              {showDeal ? (
                                <span className="hidden shrink-0 items-center rounded-full border border-[#F5D08A]/45 bg-[#8F1222] px-2 py-0.5 text-[9.5px] font-semibold text-white sm:inline-flex">
                                  {CHRISTMAS_SALE_CONFIG.dealBadgeLabel}
                                </span>
                              ) : null}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-400">
                              <span className="uppercase tracking-[0.08em] text-slate-400">
                                {getShopCategoryTag(product)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-slate-400/90">
                                {product.sku}
                              </span>
                            </div>
                          </div>

                          {/* Price & Availability */}
                          <div className="shrink-0 text-right">
                            <div className="flex items-baseline justify-end gap-1.5">
                              {deal.isDiscounted && deal.originalPrice ? (
                                <span className="text-[11px] text-slate-400 line-through tabular-nums">
                                  {formatShopRs(deal.originalPrice)}
                                </span>
                              ) : null}
                              <p className="text-xs font-semibold text-white tabular-nums sm:text-[13px]">
                                {deal.salePrice > 0
                                  ? formatShopRs(deal.salePrice)
                                  : 'Inquire'}
                              </p>
                            </div>
                            <p
                              className={`mt-0.5 text-[10px] font-medium ${
                                available
                                  ? 'text-emerald-300/90'
                                  : 'text-rose-300/80'
                              }`}
                            >
                              {available ? 'In Stock' : 'Out of Stock'}
                            </p>
                          </div>

                          <ArrowUpRight
                            className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan-300"
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div
                  data-testid="header-search-empty"
                  className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-8 text-center"
                >
                  <p className="text-sm font-medium text-white">
                    No models matched “{query.trim()}”
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Try model codes like H8c, H80x, C8W, HP7, or C6N.
                  </p>
                </div>
              )}
            </div>

            {/* Footer Bar */}
            <div className="flex items-center justify-between border-t border-white/[0.08] bg-black/35 px-4 py-2.5 text-[11px] text-slate-400 sm:px-5">
              <span>Genuine EZVIZ · 2-Year Local Warranty</span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseAll();
                }}
                className="inline-flex items-center gap-1 font-medium text-[#00d4ff] transition-colors hover:text-cyan-200"
              >
                <span>Browse Full Catalog</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
