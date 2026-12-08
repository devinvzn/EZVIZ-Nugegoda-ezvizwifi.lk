import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronDown,
  GitCompareArrows,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { Product } from '../data/products';
import { useComparison } from '../context/ComparisonContext';
import {
  buildComparisonSpecRows,
  MAX_COMPARE_ITEMS,
} from '../utils/comparisonLogic';
import {
  formatShopRs,
  getShopEffectivePrice,
  isProductAvailable,
} from '../utils/shopLogic';
import { EASE_CINEMATIC, SPRING_SNAPPY } from './MotionPrimitives';

interface ProductComparisonModalProps {
  onInspectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onBrowseCameras: () => void;
}

export function ProductComparisonModal({
  onInspectProduct,
  onQuickAdd,
  onBrowseCameras,
}: ProductComparisonModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const {
    comparedProducts,
    comparableCatalog,
    isModalOpen,
    maxItems,
    addToCompare,
    removeFromCompare,
    clearCompare,
    closeComparisonModal,
  } = useComparison();

  const [showDifferencesOnly, setShowDifferencesOnly] = useState(false);
  const [selectedAddId, setSelectedAddId] = useState('');

  // Lock page scroll & support Escape close while modal is open
  useEffect(() => {
    if (!isModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeComparisonModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalOpen, closeComparisonModal]);

  // Reset differences-only filter when fewer than 2 cameras remain
  useEffect(() => {
    if (comparedProducts.length < 2 && showDifferencesOnly) {
      setShowDifferencesOnly(false);
    }
  }, [comparedProducts.length, showDifferencesOnly]);

  const allSpecRows = useMemo(
    () => buildComparisonSpecRows(comparedProducts),
    [comparedProducts]
  );

  const displayedSpecRows = useMemo(
    () =>
      showDifferencesOnly && comparedProducts.length >= 2
        ? allSpecRows.filter((row) => row.hasDifference)
        : allSpecRows,
    [allSpecRows, showDifferencesOnly, comparedProducts.length]
  );

  const addableCameras = useMemo(() => {
    const selectedSet = new Set(comparedProducts.map((p) => p.id));
    return comparableCatalog
      .filter((p) => !selectedSet.has(p.id))
      .sort((a, b) => {
        const aAvail = isProductAvailable(a) ? 0 : 1;
        const bAvail = isProductAvailable(b) ? 0 : 1;
        if (aAvail !== bAvail) return aAvail - bAvail;
        return a.name.localeCompare(b.name);
      });
  }, [comparableCatalog, comparedProducts]);

  const canAddMore =
    comparedProducts.length < maxItems && addableCameras.length > 0;

  const handleAddSelect = (productId: string) => {
    if (!productId) return;
    const target = addableCameras.find((p) => p.id === productId);
    if (target) {
      addToCompare(target);
    }
    setSelectedAddId('');
  };

  const handleInspect = (product: Product) => {
    closeComparisonModal();
    onInspectProduct(product);
  };

  return (
    <AnimatePresence>
      {isModalOpen ? (
        <motion.div
          key="product-comparison-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="compare-modal-title"
          data-testid="product-comparison-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 lg:p-8"
        >
          {/* Backdrop */}
          <div
            aria-hidden="true"
            onClick={closeComparisonModal}
            className="fixed inset-0 bg-[#02050B]/84 backdrop-blur-md"
          />

          {/* Modal Surface */}
          <motion.div
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 18, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? undefined
                : { opacity: 0, y: 12, scale: 0.98 }
            }
            transition={{ duration: 0.28, ease: EASE_CINEMATIC }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-[1220px] flex-col overflow-hidden rounded-[26px] border border-white/[0.12] bg-[#070D19]/96 text-white shadow-[0_36px_110px_-20px_rgba(0,0,0,0.96),0_0_48px_-16px_rgba(34,211,238,0.22)] backdrop-blur-2xl"
          >
            {/* Subtle top hairline reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent"
            />

            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4 sm:px-7 sm:py-5">
              <div className="min-w-0">
                <h2
                  id="compare-modal-title"
                  className="font-serif-editorial text-2xl font-light tracking-[-0.02em] text-white sm:text-[30px]"
                >
                  Compare EZVIZ Cameras
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                  <span>
                    {comparedProducts.length} of {maxItems} models selected
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Side-by-side optical, night vision &amp; storage specs</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                {comparedProducts.length >= 2 ? (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showDifferencesOnly}
                    data-testid="compare-differences-toggle"
                    onClick={() => setShowDifferencesOnly((prev) => !prev)}
                    className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap ${
                      showDifferencesOnly
                        ? 'border-cyan-300/60 bg-cyan-400/16 text-white'
                        : 'border-white/[0.12] bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <span>Differences only</span>
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-4 w-7 items-center rounded-full p-0.5 transition-colors ${
                        showDifferencesOnly ? 'bg-cyan-300' : 'bg-white/15'
                      }`}
                    >
                      <span
                        className={`h-3 w-3 rounded-full bg-[#05080F] transition-transform ${
                          showDifferencesOnly ? 'translate-x-3' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                ) : null}

                {comparedProducts.length > 0 ? (
                  <button
                    type="button"
                    data-testid="compare-clear-all-btn"
                    onClick={clearCompare}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.03] px-3.5 text-xs font-medium text-slate-300 transition-colors hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear All</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  data-testid="compare-modal-close-btn"
                  onClick={closeComparisonModal}
                  aria-label="Close comparison modal"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-slate-200 transition-colors hover:border-cyan-300/55 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Body */}
            <div className="flex-1 overflow-auto">
              {comparedProducts.length === 0 ? (
                <div
                  data-testid="compare-empty-state"
                  className="mx-auto flex max-w-md flex-col items-center px-6 py-16 text-center"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-cyan-300/35 bg-cyan-400/10 text-cyan-300">
                    <GitCompareArrows className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-serif-editorial text-2xl font-light text-white">
                    No Cameras Selected Yet
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    Select up to {MAX_COMPARE_ITEMS} EZVIZ cameras from the shop
                    or add models below to compare resolution, night vision,
                    bitrates, and pricing side-by-side.
                  </p>

                  {addableCameras.length > 0 ? (
                    <div className="mt-6 w-full max-w-xs">
                      <label
                        htmlFor="compare-empty-add-select"
                        className="sr-only"
                      >
                        Add an EZVIZ camera to compare
                      </label>
                      <select
                        id="compare-empty-add-select"
                        value={selectedAddId}
                        onChange={(e) => handleAddSelect(e.target.value)}
                        data-testid="compare-add-camera-select"
                        className="h-11 w-full rounded-full border border-white/15 bg-[#0A1120] px-4 text-xs font-medium text-white focus:border-cyan-300/65 focus:outline-none"
                      >
                        <option value="" className="bg-[#070D19]">
                          + Pick an EZVIZ camera to compare...
                        </option>
                        {addableCameras.map((cam) => (
                          <option
                            key={cam.id}
                            value={cam.id}
                            className="bg-[#070D19] text-white"
                          >
                            {cam.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => {
                      closeComparisonModal();
                      onBrowseCameras();
                    }}
                    className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-full border border-cyan-300/55 bg-cyan-400/14 px-5 text-xs font-semibold text-white transition-colors hover:bg-cyan-300 hover:text-[#05080F]"
                  >
                    <span>Browse Shop Cameras</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="min-w-full">
                  <table
                    data-testid="compare-spec-table"
                    className="w-full border-collapse text-left"
                  >
                    <thead className="sticky top-0 z-20 bg-[#070D19]/98 backdrop-blur-xl">
                      <tr className="border-b border-white/[0.09]">
                        {/* Left Sticky Spec Label Column Header */}
                        <th
                          scope="col"
                          className="sticky left-0 z-30 w-[160px] min-w-[155px] border-r border-white/[0.08] bg-[#070D19] p-4 align-bottom sm:w-[205px] sm:min-w-[200px] sm:p-5"
                        >
                          <p className="text-xs font-medium text-slate-400">
                            Specifications
                          </p>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                            {comparedProducts.length === 1
                              ? 'Add a second camera to compare differences.'
                              : 'Highlighted rows indicate spec differences.'}
                          </p>
                        </th>

                        {/* Selected Camera Columns */}
                        {comparedProducts.map((product) => {
                          const available = isProductAvailable(product);
                          const price = getShopEffectivePrice(product);
                          return (
                            <th
                              key={product.id}
                              scope="col"
                              data-testid={`compare-col-${product.id}`}
                              className="min-w-[225px] max-w-[280px] border-r border-white/[0.06] p-4 align-top last:border-r-0 sm:min-w-[245px] sm:p-5"
                            >
                              <div className="relative flex flex-col">
                                {/* Remove button */}
                                <button
                                  type="button"
                                  data-testid={`compare-remove-${product.id}`}
                                  onClick={() => removeFromCompare(product.id)}
                                  aria-label={`Remove ${product.name} from comparison`}
                                  className="absolute right-0 top-0 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-[#05080F]/80 text-slate-400 transition-colors hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>

                                {/* Product Cutout Stage */}
                                <button
                                  type="button"
                                  onClick={() => handleInspect(product)}
                                  aria-label={`Inspect ${product.name}`}
                                  className="flex h-32 w-full items-center justify-center rounded-2xl border border-white/[0.07] bg-[#05080F]/90 p-4 transition-colors hover:border-cyan-300/40"
                                >
                                  {product.image ? (
                                    <img
                                      src={product.image}
                                      alt={product.name}
                                      referrerPolicy="no-referrer"
                                      className="max-h-24 w-auto object-contain select-none drop-shadow-[0_12px_20px_rgba(0,0,0,0.8)]"
                                    />
                                  ) : (
                                    <ShieldCheck
                                      className="h-8 w-8 text-cyan-300/75"
                                      aria-hidden="true"
                                    />
                                  )}
                                </button>

                                {/* Model Title */}
                                <button
                                  type="button"
                                  onClick={() => handleInspect(product)}
                                  className="mt-3 text-left text-sm font-semibold leading-snug text-white transition-colors hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                                >
                                  {product.name}
                                </button>

                                {/* Price + Availability */}
                                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                                  <span className="text-base font-semibold text-white tabular-nums">
                                    {price > 0 ? formatShopRs(price) : 'Inquire'}
                                  </span>
                                  <span
                                    className={`text-[11px] font-medium ${
                                      available
                                        ? 'text-emerald-300'
                                        : 'text-rose-300/90'
                                    }`}
                                  >
                                    {available ? 'In Stock' : 'Out of Stock'}
                                  </span>
                                </div>

                                {/* Column Quick Actions */}
                                <div className="mt-3 flex items-center gap-2">
                                  {available ? (
                                    <motion.button
                                      type="button"
                                      whileTap={
                                        prefersReducedMotion
                                          ? undefined
                                          : { scale: 0.96 }
                                      }
                                      transition={SPRING_SNAPPY}
                                      onClick={() => onQuickAdd(product)}
                                      aria-label={`Add ${product.name} to cart`}
                                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-cyan-300/60 bg-cyan-300 px-3 text-xs font-semibold text-[#05080F] transition-colors hover:bg-cyan-200 whitespace-nowrap"
                                    >
                                      <ShoppingBag
                                        className="h-3.5 w-3.5 shrink-0"
                                        aria-hidden="true"
                                      />
                                      <span>Add to Cart</span>
                                    </motion.button>
                                  ) : (
                                    <span className="inline-flex h-9 flex-1 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] px-3 text-xs font-medium text-slate-500 whitespace-nowrap">
                                      Sold Out
                                    </span>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => handleInspect(product)}
                                    aria-label={`Open ${product.name} page`}
                                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-200 transition-colors hover:border-cyan-300/55 hover:text-cyan-200"
                                  >
                                    <ArrowUpRight
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                  </button>
                                </div>
                              </div>
                            </th>
                          );
                        })}

                        {/* Optional "+ Add Camera" Column when < MAX_COMPARE_ITEMS */}
                        {canAddMore ? (
                          <th
                            scope="col"
                            className="min-w-[215px] max-w-[240px] p-4 align-middle sm:p-5"
                          >
                            <div className="flex h-full min-h-[210px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.14] bg-white/[0.02] p-4 text-center">
                              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-300/35 bg-cyan-400/10 text-cyan-300">
                                <Plus className="h-4 w-4" aria-hidden="true" />
                              </div>
                              <p className="mt-2.5 text-xs font-medium text-white">
                                Add Another Model
                              </p>
                              <p className="mt-1 text-[11px] text-slate-400">
                                {maxItems - comparedProducts.length} slot
                                {maxItems - comparedProducts.length === 1
                                  ? ''
                                  : 's'}{' '}
                                remaining
                              </p>
                              <label
                                htmlFor="compare-column-add-select"
                                className="sr-only"
                              >
                                Add camera to comparison
                              </label>
                              <div className="relative mt-3 w-full">
                                <select
                                  id="compare-column-add-select"
                                  value={selectedAddId}
                                  onChange={(e) => handleAddSelect(e.target.value)}
                                  data-testid="compare-add-camera-select"
                                  className="h-9 w-full appearance-none rounded-full border border-white/15 bg-[#0A1120] pl-3.5 pr-8 text-xs text-slate-200 focus:border-cyan-300/65 focus:outline-none"
                                >
                                  <option value="" className="bg-[#070D19]">
                                    Select camera...
                                  </option>
                                  {addableCameras.map((cam) => (
                                    <option
                                      key={cam.id}
                                      value={cam.id}
                                      className="bg-[#070D19] text-white"
                                    >
                                      {cam.name}
                                    </option>
                                  ))}
                                </select>
                                <ChevronDown
                                  className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                                  aria-hidden="true"
                                />
                              </div>
                            </div>
                          </th>
                        ) : null}
                      </tr>
                    </thead>

                    <tbody>
                      {displayedSpecRows.map((row) => (
                        <tr
                          key={row.key}
                          data-testid={`compare-row-${row.key}`}
                          data-has-difference={row.hasDifference ? 'true' : 'false'}
                          className={`border-b border-white/[0.06] transition-colors ${
                            row.hasDifference
                              ? 'bg-cyan-400/[0.04]'
                              : 'bg-transparent'
                          }`}
                        >
                          <th
                            scope="row"
                            className="sticky left-0 z-10 border-r border-white/[0.08] bg-[#070D19] px-4 py-3.5 text-xs font-medium text-slate-400 sm:px-5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span>{row.label}</span>
                              {row.hasDifference ? (
                                <span className="text-[10px] font-medium text-cyan-300/90">
                                  Differs
                                </span>
                              ) : null}
                            </div>
                          </th>

                          {row.values.map((val, idx) => (
                            <td
                              key={`${row.key}-${comparedProducts[idx]?.id ?? idx}`}
                              className={`border-r border-white/[0.06] px-4 py-3.5 text-xs leading-relaxed last:border-r-0 sm:px-5 sm:text-[13px] ${
                                row.key === 'price'
                                  ? 'font-semibold text-white tabular-nums'
                                  : row.key === 'sku'
                                  ? 'font-mono text-xs text-slate-300 tabular-nums'
                                  : row.key === 'bitrate'
                                  ? 'text-cyan-100 tabular-nums'
                                  : row.hasDifference
                                  ? 'text-white'
                                  : 'text-slate-300'
                              }`}
                            >
                              {val}
                            </td>
                          ))}

                          {canAddMore ? (
                            <td className="px-4 py-3.5 text-xs text-slate-600 sm:px-5">
                              —
                            </td>
                          ) : null}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
