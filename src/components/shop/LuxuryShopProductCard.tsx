import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import {
  ArrowUpRight,
  Check,
  GitCompareArrows,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { Product } from '../../data/products';
import { useComparison } from '../../context/ComparisonContext';
import { isComparableCameraProduct } from '../../utils/comparisonLogic';
import {
  extractQuickSpecs,
  formatShopRs,
  getShopCategoryTag,
  isProductAvailable,
} from '../../utils/shopLogic';
import { buildProductImageAltText } from '../../utils/seoLogic';
import {
  CHRISTMAS_SALE_CONFIG,
  ENABLE_CHRISTMAS_SALE,
} from '../../config/seasonal';
import { resolveProductChristmasDeal } from '../../utils/christmasSaleLogic';
import { KokoInstallmentLine } from '../KokoInstallmentLine';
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

  // GPU-composited cursor-tracking spotlight (zero React re-renders on move)
  const pointerX = useMotionValue(180);
  const pointerY = useMotionValue(140);
  const spotlightAlpha = useMotionValue(0);

  const smoothX = useSpring(pointerX, { stiffness: 320, damping: 32, mass: 0.45 });
  const smoothY = useSpring(pointerY, { stiffness: 320, damping: 32, mass: 0.45 });
  const smoothAlpha = useSpring(spotlightAlpha, { stiffness: 260, damping: 28 });

  const borderSpotlight = useMotionTemplate`radial-gradient(240px circle at ${smoothX}px ${smoothY}px, rgba(103, 232, 249, 0.92), rgba(34, 211, 238, 0.36) 44%, transparent 72%)`;
  const innerSpotlight = useMotionTemplate`radial-gradient(320px circle at ${smoothX}px ${smoothY}px, rgba(34, 211, 238, 0.14), rgba(14, 165, 233, 0.04) 46%, transparent 74%)`;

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
  const deal = resolveProductChristmasDeal(product);
  const showChristmasDeal = ENABLE_CHRISTMAS_SALE && deal.isDiscounted;
  const { isCompared, toggleCompare } = useComparison();
  const canCompare = isComparableCameraProduct(product);
  const compared = canCompare && isCompared(product.id);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || !available) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.set(e.clientX - rect.left);
    pointerY.set(e.clientY - rect.top);
    spotlightAlpha.set(1);
  };

  const handlePointerLeave = () => {
    spotlightAlpha.set(0);
  };

  const handleAddClick = () => {
    if (!available) return;
    onQuickAdd(product);
    setJustAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setJustAdded(false);
    }, 1450);
  };

  // Row-local stagger keeps deep scroll rows crisp and responsive
  const revealDelay = prefersReducedMotion ? 0 : (index % 3) * 0.065;

  return (
    <motion.article
      layout={prefersReducedMotion ? false : 'position'}
      data-testid={`shop-card-${product.id}`}
      data-availability={available ? 'in-stock' : 'out-of-stock'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={
        prefersReducedMotion
          ? undefined
          : {
              opacity: 0,
              scale: 0.96,
              y: 12,
              transition: { duration: 0.22, ease: EASE_CINEMATIC },
            }
      }
      transition={{
        opacity: { duration: 0.34, delay: revealDelay, ease: EASE_CINEMATIC },
        y: { duration: 0.38, delay: revealDelay, ease: EASE_CINEMATIC },
        scale: { duration: 0.36, delay: revealDelay, ease: EASE_CINEMATIC },
        layout: { type: 'spring', stiffness: 320, damping: 32, mass: 0.85 },
      }}
      className={`group relative flex h-full flex-col overflow-hidden rounded-[24px] border bg-[#0A1120]/76 backdrop-blur-2xl transition-[border-color,box-shadow,transform] duration-300 ease-out will-change-transform ${
        available
          ? 'border-white/[0.09] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.08)] hover:-translate-y-1 hover:border-cyan-300/55 hover:shadow-[0_28px_72px_-18px_rgba(34,211,238,0.26),inset_0_1px_0_rgba(165,243,252,0.24)]'
          : 'border-white/[0.06] opacity-90 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.85)] hover:border-white/[0.14]'
      }`}
    >
      {/* Mouse-tracking radial cyan spotlight along the glassmorphism border */}
      {!prefersReducedMotion && available ? (
        <>
          <motion.div
            aria-hidden="true"
            data-testid="card-border-spotlight"
            style={{
              background: borderSpotlight,
              opacity: smoothAlpha,
              padding: '1px',
              WebkitMask:
                'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              maskComposite: 'exclude',
            }}
            className="pointer-events-none absolute inset-0 z-30 rounded-[inherit]"
          />
          {/* Mouse-tracking subtle inner cyan glass reflection */}
          <motion.div
            aria-hidden="true"
            style={{
              background: innerSpotlight,
              opacity: smoothAlpha,
            }}
            className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
          />
        </>
      ) : null}

      {/* Subtle top-edge cyan hover reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-cyan-300/0 to-transparent transition-all duration-300 group-hover:via-cyan-300/70"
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
              ? 'radial-gradient(circle at 50% 48%, rgba(34, 211, 238, 0.28) 0%, rgba(56, 189, 248, 0.1) 44%, transparent 74%)'
              : 'none',
          }}
        />

        {/* Top-left distinctive Christmas Deal badge on ALL discounted items, or stock status on non-discounted items */}
        <div className="absolute left-4 top-4 z-20 flex flex-wrap items-center gap-1.5">
          {showChristmasDeal ? (
            <span
              data-testid="christmas-deal-badge"
              className={`inline-flex items-center gap-1.5 rounded-full border border-[#F5D08A]/50 bg-gradient-to-r from-[#8F1222] to-[#B4182D] px-2.5 py-1 text-[11px] font-semibold tracking-[0.02em] text-white shadow-[0_8px_22px_-6px_rgba(180,24,45,0.85)] backdrop-blur-md ${
                available ? '' : 'opacity-85'
              }`}
            >
              <span>{CHRISTMAS_SALE_CONFIG.dealBadgeLabel}</span>
              {deal.savingsPercent ? (
                <span className="font-mono text-[10px] font-bold text-[#FDE68A] tabular-nums">
                  −{deal.savingsPercent}%
                </span>
              ) : null}
            </span>
          ) : available ? (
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

        {/* Top-right circular arrow button (↗) linking to PDP with diagonal hover nudge */}
        <motion.button
          type="button"
          onClick={() => onInspect(product)}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
          transition={SPRING_SNAPPY}
          aria-label={`View ${product.name} details`}
          className="group/arrow absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#05080F]/65 text-slate-200 backdrop-blur-md transition-colors duration-200 group-hover:border-cyan-300/60 group-hover:text-cyan-200 hover:!border-cyan-300 hover:!bg-cyan-300 hover:!text-[#05080F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
        >
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[2px] group-hover:-translate-y-[2px] group-hover/arrow:translate-x-[3px] group-hover/arrow:-translate-y-[3px]"
            aria-hidden="true"
          />
        </motion.button>

        {/* Clickable product image with smooth float & scale-105 lift on card hover */}
        <button
          type="button"
          onClick={() => onInspect(product)}
          aria-label={`Inspect ${product.name}`}
          className="relative z-10 flex h-full w-full items-center justify-center p-6 sm:p-7 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-cyan-300"
        >
          {!imgError && product.image ? (
            <img
              src={product.image}
              alt={buildProductImageAltText({
                title: product.name,
                variant: product.variants[0]?.label,
                category: product.category,
                categoryLabel: product.categoryLabel,
                shortSpec: product.shortSpec,
              })}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`max-h-[160px] sm:max-h-[172px] w-auto max-w-full border-0 bg-transparent object-contain select-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
                available
                  ? 'drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)] group-hover:scale-[1.05] group-hover:-translate-y-1.5'
                  : 'opacity-50 grayscale-[35%] drop-shadow-[0_14px_20px_rgba(0,0,0,0.65)]'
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
        {/* Bottom-right subtle Compare Camera toggle (cameras only, excluded on memory cards) */}
        {canCompare ? (
          <motion.button
            type="button"
            onClick={() => toggleCompare(product)}
            whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
            transition={SPRING_SNAPPY}
            aria-pressed={compared}
            aria-label={
              compared
                ? `Remove ${product.name} from comparison`
                : `Add ${product.name} to comparison`
            }
            data-testid={`compare-toggle-${product.id}`}
            className={`absolute bottom-3 right-3.5 z-20 inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium backdrop-blur-md transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap ${
              compared
                ? 'border-cyan-300/75 bg-cyan-400/20 text-cyan-100 shadow-[0_0_20px_-6px_rgba(34,211,238,0.65)]'
                : 'border-white/12 bg-[#05080F]/72 text-slate-300 hover:border-cyan-300/50 hover:bg-cyan-400/12 hover:text-white'
            }`}
          >
            {compared ? (
              <Check className="h-3 w-3 shrink-0 text-cyan-300" aria-hidden="true" />
            ) : (
              <GitCompareArrows
                className="h-3 w-3 shrink-0 text-slate-400"
                aria-hidden="true"
              />
            )}
            <span>{compared ? 'Comparing' : 'Compare'}</span>
          </motion.button>
        ) : null}
      </div>

      {/* BOTTOM: Category Tag, Title, Quick Specs, Price + Add to Cart */}
      <div className="relative z-20 flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400 transition-colors duration-200 group-hover:text-cyan-300/80">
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
                  className="inline-flex items-center rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] text-slate-300/90 transition-colors duration-200 group-hover:border-white/[0.14]"
                >
                  {spec}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {/* Bottom Price, Savings, Koko Installment & Action Footer */}
        <div className="mt-4 border-t border-white/[0.07] pt-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              {deal.salePrice > 0 ? (
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <p
                    data-testid="card-sale-price"
                    className="text-[19px] sm:text-[20px] font-semibold tracking-[-0.015em] text-white tabular-nums"
                  >
                    {formatShopRs(deal.salePrice)}
                  </p>
                  {deal.isDiscounted && deal.originalPrice ? (
                    <span
                      data-testid="card-original-price"
                      className="text-xs font-medium text-slate-400 line-through tabular-nums sm:text-[13px]"
                    >
                      {formatShopRs(deal.originalPrice)}
                    </span>
                  ) : null}
                </div>
              ) : (
                <p className="text-sm font-medium text-slate-400">
                  Currently Unavailable
                </p>
              )}
              {available && showChristmasDeal && deal.savingsAmount > 0 ? (
                <p
                  data-testid="card-savings-note"
                  className="mt-0.5 text-[11px] font-medium text-[#F5D08A] tabular-nums"
                >
                  Save {formatShopRs(deal.savingsAmount)} ·{' '}
                  {CHRISTMAS_SALE_CONFIG.shortValidityLabel}
                </p>
              ) : (
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {available ? '2-Yr Local Warranty' : 'Restocking Soon'}
                </p>
              )}
            </div>

            {available ? (
              <motion.button
                type="button"
                onClick={handleAddClick}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.93 }}
                transition={SPRING_SNAPPY}
                aria-label={`Add ${product.name} to cart`}
                className={`relative inline-flex h-10 min-w-[118px] shrink-0 items-center justify-center overflow-hidden rounded-full px-4 text-xs font-semibold tracking-[0.01em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap ${
                  justAdded
                    ? 'border border-emerald-400/55 bg-emerald-400/18 text-emerald-200 shadow-[0_0_24px_-4px_rgba(52,211,153,0.52)]'
                    : 'border border-cyan-300/45 bg-cyan-400/12 text-white shadow-[0_0_24px_-8px_rgba(34,211,238,0.45)] hover:border-cyan-200 hover:bg-cyan-300 hover:text-[#05080F]'
                }`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {justAdded ? (
                    <motion.span
                      key="added-state"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 8, scale: 0.85 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8, scale: 0.9 }}
                      transition={SPRING_SNAPPY}
                      className="inline-flex items-center gap-1.5"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />
                      <span>Added</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="default-state"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.16, ease: EASE_CINEMATIC }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Add to Cart</span>
                    </motion.span>
                  )}
                </AnimatePresence>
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

          {deal.salePrice > 0 ? (
            <KokoInstallmentLine
              price={deal.salePrice}
              size="card"
              testId="card-koko-installment"
              amountTestId="card-koko-amount"
              className="mt-2"
            />
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}

export function LuxuryShopSkeletonCard({ index = 0 }: { index?: number }) {
  return (
    <div
      aria-hidden="true"
      className="luxury-glass-shimmer flex flex-col overflow-hidden rounded-[24px] border border-white/[0.09] bg-[#0A1120]/74 backdrop-blur-xl shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)]"
      style={{ animationDelay: `${index * 140}ms` }}
    >
      <div className="relative aspect-[16/10] w-full border-b border-white/[0.06] bg-[#070D19] p-5">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 52%, rgba(34, 211, 238, 0.08) 0%, transparent 66%)',
          }}
        />
        <div className="relative z-10 flex items-center justify-between">
          <div className="h-6 w-20 rounded-full bg-white/[0.06]" />
          <div className="h-9 w-9 rounded-full bg-white/[0.06]" />
        </div>
        <div className="relative z-10 mx-auto mt-5 h-28 w-28 rounded-full bg-white/[0.04] border border-white/[0.05]" />
      </div>
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="h-3 w-28 rounded bg-white/[0.07]" />
          <div className="mt-3 h-5 w-3/4 rounded bg-white/[0.09]" />
          <div className="mt-3 flex gap-2">
            <div className="h-5 w-16 rounded-md bg-white/[0.05]" />
            <div className="h-5 w-24 rounded-md bg-white/[0.05]" />
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-3.5">
          <div>
            <div className="h-6 w-24 rounded bg-white/[0.09]" />
            <div className="mt-1.5 h-3 w-20 rounded bg-white/[0.05]" />
          </div>
          <div className="h-10 w-28 rounded-full bg-white/[0.07]" />
        </div>
      </div>
    </div>
  );
}
