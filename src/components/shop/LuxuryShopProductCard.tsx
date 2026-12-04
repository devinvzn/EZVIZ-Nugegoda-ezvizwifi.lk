import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Check, ShieldCheck, ShoppingBag } from 'lucide-react';
import { Product } from '../../data/products';
import {
  extractQuickSpecs,
  formatShopRs,
  getShopCategoryTag,
  isProductAvailable,
} from '../../utils/shopLogic';
import { EASE_CINEMATIC, SPRING_SNAPPY } from '../MotionPrimitives';

interface LuxuryShopProductCardProps {
  product: Product;
  index: number;
  onInspect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function LuxuryShopProductCard({
  product,
  index,
  onInspect,
  onQuickAdd,
}: LuxuryShopProductCardProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setImgError(false);
  }, [product.image]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const available = isProductAvailable(product);
  const categoryTag = getShopCategoryTag(product);
  const quickSpecs = extractQuickSpecs(product);

  const handleAddClick = () => {
    if (!available) return;
    onQuickAdd(product);
    setJustAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setJustAdded(false);
    }, 1300);
  };

  return (
    <motion.article
      data-testid={`shop-card-${product.id}`}
      data-availability={available ? 'in-stock' : 'out-of-stock'}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.42,
        delay: prefersReducedMotion ? 0 : Math.min((index % 12) * 0.04, 0.32),
        ease: EASE_CINEMATIC,
      }}
      className={`group relative flex h-full flex-col overflow-hidden rounded-[24px] border bg-[#0A1120]/76 backdrop-blur-2xl transition-all duration-300 ${
        available
          ? 'border-white/[0.09] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.08)] hover:-translate-y-1 hover:border-cyan-300/55 hover:shadow-[0_28px_68px_-20px_rgba(34,211,238,0.22),inset_0_1px_0_rgba(165,243,252,0.22)]'
          : 'border-white/[0.06] opacity-90 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.85)] hover:border-white/[0.14]'
      }`}
    >
      {/* Subtle top-edge cyan hover reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/0 to-transparent transition-all duration-300 group-hover:via-cyan-300/60"
      />

      {/* TOP: Studio Hardware Stage */}
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/[0.06] bg-[#070D19]">
        {/* Radial studio spotlight behind hardware */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background: available
              ? 'radial-gradient(circle at 50% 52%, rgba(34, 211, 238, 0.16) 0%, rgba(14, 165, 233, 0.06) 38%, rgba(5, 8, 15, 0) 72%)'
              : 'radial-gradient(circle at 50% 52%, rgba(148, 163, 184, 0.09) 0%, rgba(5, 8, 15, 0) 68%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: available
              ? 'radial-gradient(circle at 50% 48%, rgba(34, 211, 238, 0.24) 0%, rgba(56, 189, 248, 0.08) 44%, transparent 74%)'
              : 'none',
          }}
        />

        {/* Top-left minimalist live stock status badge */}
        <div className="absolute left-4 top-4 z-20">
          {available ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-[#05080F]/75 px-2.5 py-1 text-[11px] font-medium tracking-[0.02em] text-emerald-200 backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
              />
              In Stock
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-[#120A10]/80 px-2.5 py-1 text-[11px] font-medium tracking-[0.02em] text-rose-200/85 backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-rose-400/75"
              />
              Out of Stock
            </span>
          )}
        </div>

        {/* Top-right circular arrow button (↗) linking to PDP */}
        <motion.button
          type="button"
          onClick={() => onInspect(product)}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.94 }}
          transition={SPRING_SNAPPY}
          aria-label={`View ${product.name} details`}
          className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#05080F]/65 text-slate-200 backdrop-blur-md transition-colors duration-200 hover:border-cyan-300 hover:bg-cyan-300 hover:text-[#05080F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
        >
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </motion.button>

        {/* Clickable product image */}
        <button
          type="button"
          onClick={() => onInspect(product)}
          aria-label={`Inspect ${product.name}`}
          className="relative z-10 flex h-full w-full items-center justify-center p-6 sm:p-7 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-cyan-300"
        >
          {!imgError && product.image ? (
            <img
              src={product.image}
              alt={`${product.name} — ${product.shortSpec}`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`max-h-[160px] sm:max-h-[172px] w-auto max-w-full object-contain select-none transition-all duration-500 ease-out ${
                available
                  ? 'drop-shadow-[0_22px_30px_rgba(0,0,0,0.82)] group-hover:scale-[1.07] group-hover:-translate-y-1'
                  : 'opacity-45 grayscale-[38%] drop-shadow-[0_14px_20px_rgba(0,0,0,0.65)]'
              }`}
            />
          ) : (
            <div className="flex h-36 w-36 flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-400">
              <ShieldCheck
                className="h-9 w-9 text-cyan-300/80"
                aria-hidden="true"
              />
              <span className="mt-2 font-mono text-[10px] tracking-[0.1em] uppercase text-slate-400">
                {product.sku}
              </span>
            </div>
          )}
        </button>
      </div>

      {/* BOTTOM: Category Tag, Title, Quick Specs, Price + Add to Cart */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">
            {categoryTag}
          </p>

          <h3 className="mt-1.5 text-[17px] font-medium leading-snug tracking-[-0.01em] text-white">
            <button
              type="button"
              onClick={() => onInspect(product)}
              className="text-left transition-colors duration-200 hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              {product.name}
            </button>
          </h3>

          {/* 2–3 Subtle Quick-Spec Chips */}
          {quickSpecs.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {quickSpecs.map((spec) => (
                <span
                  key={spec}
                  className="inline-flex items-center rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] text-slate-300/90"
                >
                  {spec}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {/* Bottom Price & Action Row */}
        <div className="mt-4 flex items-end justify-between gap-3 border-t border-white/[0.07] pt-3.5">
          <div className="min-w-0">
            {product.basePrice > 0 ? (
              <p className="text-[19px] sm:text-[20px] font-semibold tracking-[-0.015em] text-white tabular-nums">
                {formatShopRs(product.basePrice)}
              </p>
            ) : (
              <p className="text-sm font-medium text-slate-400">
                Currently Unavailable
              </p>
            )}
            <p className="mt-0.5 text-[11px] text-slate-500">
              {available ? '2-Yr Local Warranty' : 'Restocking Soon'}
            </p>
          </div>

          {available ? (
            <motion.button
              type="button"
              onClick={handleAddClick}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              aria-label={`Add ${product.name} to cart`}
              className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold tracking-[0.01em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap ${
                justAdded
                  ? 'border border-emerald-400/50 bg-emerald-400/15 text-emerald-200 shadow-[0_0_20px_-4px_rgba(52,211,153,0.45)]'
                  : 'border border-cyan-300/45 bg-cyan-400/12 text-white shadow-[0_0_24px_-8px_rgba(34,211,238,0.45)] hover:border-cyan-200 hover:bg-cyan-300 hover:text-[#05080F]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Add to Cart</span>
                </>
              )}
            </motion.button>
          ) : (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="inline-flex h-10 shrink-0 cursor-not-allowed items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] px-4 text-xs font-medium text-slate-500 whitespace-nowrap"
            >
              Sold Out
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function LuxuryShopSkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#0A1120]/70 backdrop-blur-xl animate-pulse"
    >
      <div className="relative aspect-[4/3] w-full border-b border-white/[0.06] bg-[#070D19] p-6">
        <div className="flex items-center justify-between">
          <div className="h-6 w-20 rounded-full bg-white/[0.07]" />
          <div className="h-9 w-9 rounded-full bg-white/[0.07]" />
        </div>
        <div className="mx-auto mt-6 h-32 w-32 rounded-full bg-cyan-400/[0.06]" />
      </div>
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="h-3 w-28 rounded bg-white/[0.07]" />
          <div className="mt-3 h-5 w-3/4 rounded bg-white/[0.1]" />
          <div className="mt-4 flex gap-2">
            <div className="h-5 w-16 rounded-md bg-white/[0.06]" />
            <div className="h-5 w-24 rounded-md bg-white/[0.06]" />
          </div>
        </div>
        <div className="mt-6 flex items-center justify-between border-t border-white/[0.07] pt-4">
          <div>
            <div className="h-6 w-24 rounded bg-white/[0.1]" />
            <div className="mt-1.5 h-3 w-20 rounded bg-white/[0.06]" />
          </div>
          <div className="h-10 w-28 rounded-full bg-white/[0.08]" />
        </div>
      </div>
    </div>
  );
}
