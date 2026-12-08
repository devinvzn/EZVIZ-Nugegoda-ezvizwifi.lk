import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { GitCompareArrows, X } from 'lucide-react';
import { useComparison } from '../context/ComparisonContext';
import { EASE_CINEMATIC, SPRING_SNAPPY } from './MotionPrimitives';

export function ComparisonDockBar() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const {
    comparedProducts,
    maxItems,
    isModalOpen,
    limitNotice,
    removeFromCompare,
    clearCompare,
    openComparisonModal,
    dismissLimitNotice,
  } = useComparison();

  const shouldShowDock = comparedProducts.length > 0 && !isModalOpen;

  return (
    <AnimatePresence>
      {shouldShowDock ? (
        <motion.aside
          key="comparison-dock"
          aria-label="Selected EZVIZ cameras for comparison"
          data-testid="comparison-dock-bar"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: 20 }}
          transition={{ duration: 0.24, ease: EASE_CINEMATIC }}
          className="fixed bottom-3 inset-x-3 z-40 mx-auto max-w-[780px] sm:bottom-5"
        >
          {/* Optional concise max-limit alert above the dock */}
          <AnimatePresence>
            {limitNotice ? (
              <motion.div
                key="compare-limit-notice"
                role="status"
                data-testid="compare-limit-notice"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: 4 }}
                className="mb-2 flex items-center justify-between gap-3 rounded-2xl border border-cyan-300/35 bg-[#081224]/95 px-4 py-2 text-xs text-cyan-100 shadow-lg backdrop-blur-xl"
              >
                <span>{limitNotice}</span>
                <button
                  type="button"
                  onClick={dismissLimitNotice}
                  aria-label="Dismiss comparison notice"
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Compact single-row floating comparison bar (<= 60px tall on mobile) */}
          <div className="flex items-center justify-between gap-3 rounded-full border border-cyan-300/35 bg-[#070E1C]/94 px-3.5 py-2 text-white shadow-[0_24px_64px_-16px_rgba(0,0,0,0.95),0_0_32px_-12px_rgba(34,211,238,0.3)] backdrop-blur-2xl sm:px-4 sm:py-2.5">
            {/* Left: Count + Selected Camera Thumbnails */}
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-cyan-300/40 bg-cyan-400/12 text-cyan-300">
                <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
              </span>

              <div className="min-w-0">
                <p
                  data-testid="comparison-dock-count"
                  className="whitespace-nowrap text-xs font-semibold text-white tabular-nums"
                >
                  {comparedProducts.length} / {maxItems}{' '}
                  <span className="sm:hidden">Selected</span>
                  <span className="hidden sm:inline">Cameras Selected</span>
                </p>
                <p className="hidden truncate text-[11px] text-slate-400 sm:block">
                  {comparedProducts.length === 1
                    ? 'Select 1 more model or open to compare'
                    : 'Ready to compare specs side-by-side'}
                </p>
              </div>

              {/* Compact selected camera avatars with quick remove on md+ */}
              <div className="ml-1 hidden items-center gap-1.5 md:flex">
                {comparedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="group relative flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#05080F] p-1"
                    title={product.name}
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] font-medium text-cyan-200">
                        EZ
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeFromCompare(product.id)}
                      aria-label={`Remove ${product.name} from compare tray`}
                      className="absolute -right-1 -top-1 inline-flex h-4 w-4 items-center justify-center rounded-full border border-white/20 bg-[#0A1120] text-slate-300 opacity-0 transition-opacity hover:border-rose-400/60 hover:bg-rose-500/80 hover:text-white group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      <X className="h-2.5 w-2.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Clear + Primary Compare CTA */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                data-testid="comparison-dock-clear-btn"
                onClick={clearCompare}
                className="inline-flex h-9 items-center justify-center rounded-full px-2.5 text-xs font-medium text-slate-400 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap"
              >
                Clear
              </button>

              <motion.button
                type="button"
                data-testid="open-comparison-modal-btn"
                onClick={openComparisonModal}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                transition={SPRING_SNAPPY}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-cyan-300/70 bg-cyan-300 px-4 text-xs font-semibold text-[#05080F] shadow-[0_0_28px_-6px_rgba(34,211,238,0.65)] transition-colors hover:bg-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap"
              >
                <span>Compare Now</span>
              </motion.button>
            </div>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
