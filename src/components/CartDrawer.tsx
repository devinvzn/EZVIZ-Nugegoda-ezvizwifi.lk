import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import {
  formatCartItemCount,
  formatCartLkr,
  getEffectiveMaxQuantity,
  LuxuryCartLine,
  shouldShowVariantLabel,
} from '../utils/cartLogic';
import {
  CART_PAYMENT_BADGES,
  formatKokoInstallmentRs,
} from '../utils/paymentLogic';
import { buildProductImageAltText } from '../utils/seoLogic';

interface CartDrawerProps {
  onNavigateToProduct: (handleOrId: string) => void;
  onExploreCameras: () => void;
  onWhatsAppCheckout: (message: string) => void;
}

function CartItemCard({
  line,
  isPending,
  onNavigateToProduct,
  onUpdateQty,
  onRemove,
  prefersReducedMotion,
}: {
  line: LuxuryCartLine;
  isPending: boolean;
  onNavigateToProduct: (handleOrId: string) => void;
  onUpdateQty: (lineId: string, nextQty: number) => void;
  onRemove: (lineId: string) => void;
  prefersReducedMotion: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const maxAllowed = getEffectiveMaxQuantity(line);
  const atStockLimit = maxAllowed > 0 && line.quantity >= maxAllowed;
  const showVariant = shouldShowVariantLabel(line.variantTitle);

  return (
    <motion.li
      layout={!prefersReducedMotion}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, height: 0, scale: 0.96, marginBottom: 0 }
      }
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      data-testid={`cart-item-${line.productHandle || line.productId}`}
      className="overflow-hidden"
    >
      <div className="group relative flex gap-3.5 rounded-2xl border border-white/[0.09] bg-[#0A1120]/82 p-3.5 backdrop-blur-xl transition-colors duration-200 hover:border-cyan-300/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
        {/* High-res Thumbnail on dark radial cyan glow backdrop */}
        <button
          type="button"
          onClick={() => onNavigateToProduct(line.productHandle || line.productId)}
          aria-label={`View ${line.title}`}
          className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/[0.09] bg-[#060B15] p-2 transition-colors hover:border-cyan-300/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-75"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(34,211,238,0.18) 0%, rgba(14,116,144,0.05) 55%, transparent 78%)',
            }}
          />
          {!imgFailed && line.image ? (
            <img
              src={line.image}
              alt={buildProductImageAltText({
                title: line.title,
                variant: line.variantTitle,
              })}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="relative z-10 h-full w-full object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.75)] transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <ShieldCheck
              className="relative z-10 h-7 w-7 text-cyan-300/80"
              aria-hidden="true"
            />
          )}
        </button>

        {/* Item Info & Controls */}
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <button
                type="button"
                onClick={() =>
                  onNavigateToProduct(line.productHandle || line.productId)
                }
                data-testid="cart-item-title-link"
                className="line-clamp-2 text-left text-[13.5px] font-medium leading-snug text-white transition-colors hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                {line.title}
              </button>
              {showVariant ? (
                <p className="mt-0.5 truncate text-[11.5px] text-slate-400">
                  {line.variantTitle}
                </p>
              ) : null}
            </div>

            {/* Minimalist Trash / Remove Button */}
            <button
              type="button"
              onClick={() => onRemove(line.id)}
              disabled={isPending}
              data-testid="cart-item-remove-btn"
              aria-label={`Remove ${line.title} from cart`}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-transparent text-slate-400 transition-colors hover:border-rose-400/25 hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              {isPending ? (
                <Loader2
                  className="h-3.5 w-3.5 animate-spin text-cyan-300"
                  aria-hidden="true"
                />
              ) : (
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Quantity Stepper + Formatted LKR Price */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div
              className="inline-flex items-center rounded-full border border-white/[0.12] bg-[#060B15]/90 p-0.5"
              role="group"
              aria-label={`Quantity for ${line.title}`}
            >
              <button
                type="button"
                onClick={() => onUpdateQty(line.id, line.quantity - 1)}
                disabled={isPending || line.quantity <= 1}
                data-testid="cart-qty-decrease"
                aria-label={`Decrease quantity for ${line.title}`}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Minus className="h-3 w-3" aria-hidden="true" />
              </button>

              <span
                data-testid="cart-item-qty"
                className="inline-flex min-w-[28px] items-center justify-center font-mono text-xs font-medium text-white tabular-nums"
              >
                {isPending ? (
                  <Loader2
                    className="h-3 w-3 animate-spin text-cyan-300"
                    aria-label="Updating quantity"
                  />
                ) : (
                  line.quantity
                )}
              </span>

              <button
                type="button"
                onClick={() => onUpdateQty(line.id, line.quantity + 1)}
                disabled={isPending || atStockLimit}
                data-testid="cart-qty-increase"
                aria-label={`Increase quantity for ${line.title}`}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>

            <div className="text-right">
              <p
                data-testid="cart-item-price"
                className="font-mono text-sm font-semibold text-white tabular-nums"
              >
                {formatCartLkr(line.linePrice)}
              </p>
              {line.quantity > 1 ? (
                <p className="font-mono text-[10.5px] text-slate-400 tabular-nums">
                  {formatCartLkr(line.unitPrice)} each
                </p>
              ) : null}
            </div>
          </div>

          {atStockLimit && line.quantityAvailable !== null ? (
            <p className="mt-1.5 text-[11px] text-cyan-300/85">
              Max available stock ({maxAllowed}) reached
            </p>
          ) : null}
        </div>
      </div>
    </motion.li>
  );
}

export function CartDrawer({
  onNavigateToProduct,
  onExploreCameras,
  onWhatsAppCheckout,
}: CartDrawerProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const {
    isOpen,
    closeCart,
    lines,
    totalQuantity,
    subtotal,
    isHydrating,
    isMutating,
    pendingLineIds,
    cartError,
    clearCartError,
    updateItemQuantity,
    removeItem,
    proceedToCheckout,
  } = useCart();

  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState<{
    message: string;
    whatsAppMessage?: string;
  } | null>(null);

  // Clear preview checkout notice when cart opens/changes
  useEffect(() => {
    if (!isOpen) {
      setCheckoutNotice(null);
    }
  }, [isOpen, lines.length]);

  // Close on Escape & prevent background scroll while drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeCart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, closeCart]);

  const handleCheckoutClick = async () => {
    setCheckoutBusy(true);
    setCheckoutNotice(null);
    clearCartError();
    try {
      const result = await proceedToCheckout();
      if (!result.redirected && result.notice) {
        setCheckoutNotice({
          message: result.notice,
          whatsAppMessage: result.whatsAppMessage,
        });
      }
    } catch (err) {
      console.error('[CartDrawer] Checkout handler threw an exception:', err);
      setCheckoutNotice({
        message:
          err instanceof Error && err.message
            ? err.message
            : 'Unable to initiate Shopify Checkout right now. Please try again.',
      });
    } finally {
      setCheckoutBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          data-testid="luxury-cart-drawer-root"
        >
          {/* 1. DIMMED & BLURRED BACKDROP */}
          <motion.div
            key="cart-backdrop"
            data-testid="cart-drawer-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* 2. SLIDE-OVER DARK GLASSMORPHISM PANEL */}
          <motion.aside
            key="cart-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Your shopping cart"
            data-testid="cart-drawer-panel"
            initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={
              prefersReducedMotion
                ? { duration: 0.18 }
                : { type: 'spring', damping: 28, stiffness: 300 }
            }
            className="relative z-10 flex h-full w-full max-w-md flex-col overflow-hidden border-l border-cyan-300/20 bg-[#05080F]/94 text-white shadow-[-24px_0_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
          >
            {/* Subtle dotted-grid & ambient top-right cyan corner glow */}
            <div
              aria-hidden="true"
              className="luxury-dot-grid pointer-events-none absolute inset-0 opacity-45"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(34,211,238,0.22) 0%, rgba(14,116,144,0.08) 48%, transparent 74%)',
              }}
            />

            {/* 3. MINIMALIST DRAWER HEADER */}
            <header className="relative z-10 flex items-center justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
              <div className="flex items-center gap-3">
                <img
                  src="/favicon.png"
                  alt="EZVIZ WiFi Nugegoda"
                  data-testid="cart-drawer-brand-icon"
                  className="h-6 w-6 shrink-0 rounded-md object-contain mix-blend-lighten select-none"
                />
                <h2 className="font-serif-editorial text-[34px] font-light leading-none tracking-[-0.02em]">
                  <span className="text-white">Your </span>
                  <span className="text-slate-400/90">Cart.</span>
                </h2>
                <motion.span
                  key={totalQuantity}
                  data-testid="cart-drawer-count-pill"
                  initial={
                    prefersReducedMotion ? false : { scale: 0.85, opacity: 0.7 }
                  }
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="inline-flex items-center rounded-full border border-cyan-300/35 bg-cyan-400/12 px-2.5 py-0.5 font-mono text-[11px] font-medium text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.22)] tabular-nums"
                >
                  {formatCartItemCount(totalQuantity)}
                </motion.span>
              </div>

              <button
                type="button"
                onClick={closeCart}
                data-testid="cart-drawer-close-btn"
                aria-label="Close cart drawer"
                className="group inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/14 bg-white/[0.05] text-slate-300 transition-all duration-300 hover:rotate-90 hover:border-cyan-300/45 hover:bg-cyan-400/12 hover:text-white hover:shadow-[0_0_20px_rgba(34,211,238,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            {/* Optional live error banner */}
            <AnimatePresence>
              {cartError ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  role="alert"
                  className="relative z-10 border-b border-amber-400/25 bg-amber-500/10 px-6 py-2.5 text-xs text-amber-200"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span>{cartError}</span>
                    <button
                      type="button"
                      onClick={clearCartError}
                      className="text-amber-200/80 hover:text-white"
                      aria-label="Dismiss message"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* 4. SCROLLABLE CART ITEMS LIST OR EMPTY STATE */}
            <div className="relative z-10 flex-1 overflow-y-auto px-5 py-5">
              {isHydrating && lines.length === 0 ? (
                <div className="space-y-3" aria-busy="true">
                  {[0, 1].map((idx) => (
                    <div
                      key={idx}
                      className="flex gap-3.5 rounded-2xl border border-white/[0.07] bg-[#0A1120]/70 p-3.5"
                    >
                      <div className="shop-shimmer h-20 w-20 rounded-xl bg-white/[0.06]" />
                      <div className="flex-1 space-y-2.5 py-1">
                        <div className="shop-shimmer h-4 w-3/4 rounded bg-white/[0.06]" />
                        <div className="shop-shimmer h-3 w-1/3 rounded bg-white/[0.05]" />
                        <div className="shop-shimmer h-6 w-24 rounded-full bg-white/[0.06]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : lines.length === 0 ? (
                /* 5. EMPTY CART STATE */
                <motion.div
                  key="cart-empty-state"
                  data-testid="cart-empty-state"
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 14 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="flex h-full min-h-[380px] flex-col items-center justify-center px-4 text-center"
                >
                  <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-cyan-300/25 bg-[#0A1222]/90 shadow-[0_0_40px_rgba(34,211,238,0.18)]">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(34,211,238,0.2) 0%, transparent 72%)',
                      }}
                    />
                    <ShoppingBag
                      className="relative z-10 h-8 w-8 stroke-[1.5] text-cyan-300"
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mt-6 font-serif-editorial text-[30px] font-light tracking-[-0.02em] text-white">
                    Your cart is empty
                  </h3>
                  <p className="mt-2.5 max-w-[260px] text-[13px] leading-relaxed text-slate-400">
                    Explore authentic EZVIZ Wi-Fi, Dual-Lens, and 4G cameras
                    engineered for 24/7 protection.
                  </p>

                  <motion.button
                    type="button"
                    data-testid="cart-explore-cameras-btn"
                    whileHover={
                      prefersReducedMotion ? undefined : { scale: 1.02 }
                    }
                    whileTap={
                      prefersReducedMotion ? undefined : { scale: 0.97 }
                    }
                    onClick={() => {
                      closeCart();
                      onExploreCameras();
                    }}
                    className="mt-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/45 bg-cyan-400/14 px-6 py-3 text-xs font-medium tracking-[0.04em] text-cyan-100 shadow-[0_0_28px_rgba(34,211,238,0.24)] transition-colors hover:border-cyan-200/70 hover:bg-cyan-400/22 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                  >
                    <span>Explore Cameras</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </motion.button>
                </motion.div>
              ) : (
                <ul className="space-y-3" aria-label="Cart items">
                  <AnimatePresence initial={false}>
                    {lines.map((line) => (
                      <CartItemCard
                        key={line.id}
                        line={line}
                        isPending={Boolean(pendingLineIds[line.id])}
                        onNavigateToProduct={(handleOrId) => {
                          closeCart();
                          onNavigateToProduct(handleOrId);
                        }}
                        onUpdateQty={updateItemQuantity}
                        onRemove={removeItem}
                        prefersReducedMotion={prefersReducedMotion}
                      />
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* 6. STICKY GLASSMORPHISM FOOTER & SHOPIFY CHECKOUT */}
            {lines.length > 0 ? (
              <footer className="relative z-10 border-t border-white/[0.08] bg-[#060B16]/90 px-6 pb-6 pt-5 backdrop-blur-2xl">
                {/* Subtle cyan top hairline divider glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/45 to-transparent"
                />

                {/* Preview fallback notice when Shopify env vars are not yet set */}
                <AnimatePresence>
                  {checkoutNotice ? (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      data-testid="cart-checkout-preview-notice"
                      className="mb-4 rounded-xl border border-cyan-300/25 bg-cyan-400/[0.07] p-3 text-xs leading-relaxed text-slate-200"
                    >
                      <p>{checkoutNotice.message}</p>
                      {checkoutNotice.whatsAppMessage ? (
                        <button
                          type="button"
                          onClick={() => {
                            closeCart();
                            onWhatsAppCheckout(checkoutNotice.whatsAppMessage!);
                          }}
                          className="mt-2.5 inline-flex items-center gap-1.5 font-medium text-cyan-300 underline-offset-4 hover:text-cyan-200 hover:underline"
                        >
                          <MessageCircle
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Complete Order via WhatsApp</span>
                        </button>
                      ) : null}
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-medium text-slate-300">
                    Subtotal
                  </span>
                  <span
                    data-testid="cart-drawer-subtotal"
                    className="font-mono text-xl font-semibold tracking-tight text-white tabular-nums"
                  >
                    {formatCartLkr(subtotal)}
                  </span>
                </div>

                {/* Dynamic KOKO 3x Installment Breakdown */}
                <div
                  data-testid="cart-koko-breakdown"
                  className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-300"
                >
                  <span>or 3 ×</span>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {formatKokoInstallmentRs(subtotal)}
                  </span>
                  <span>with</span>
                  <span className="inline-flex items-center rounded-md border border-cyan-300/40 bg-cyan-400/14 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] text-cyan-200">
                    KOKO
                  </span>
                </div>

                <p className="mt-2 text-[11.5px] text-slate-400">
                  Shipping &amp; taxes calculated at checkout • Islandwide
                  Delivery
                </p>

                <motion.button
                  type="button"
                  data-testid="cart-proceed-checkout-btn"
                  disabled={checkoutBusy || isMutating}
                  whileHover={
                    prefersReducedMotion ? undefined : { scale: 1.012 }
                  }
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.975 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  onClick={handleCheckoutClick}
                  className="group mt-4 inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-cyan-300/55 bg-gradient-to-r from-cyan-400/25 via-sky-400/25 to-cyan-300/25 px-6 py-3.5 text-sm font-medium tracking-[0.02em] text-white shadow-[0_0_32px_rgba(34,211,238,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-200 hover:border-cyan-200/80 hover:from-cyan-400/35 hover:via-sky-400/35 hover:to-cyan-300/35 hover:shadow-[0_0_40px_rgba(34,211,238,0.4)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  {checkoutBusy || isMutating ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin text-cyan-200"
                        aria-hidden="true"
                      />
                      <span>Preparing Checkout...</span>
                    </>
                  ) : (
                    <>
                      <span>Proceed to Checkout</span>
                      <ArrowRight
                        className="h-4 w-4 text-cyan-200 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </motion.button>

                {/* Minimalist Dark-Glass Payment & Fulfillment Badges */}
                <div
                  data-testid="cart-payment-badges"
                  aria-label="Accepted payment and delivery methods"
                  className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5"
                >
                  {CART_PAYMENT_BADGES.map((label) => (
                    <span
                      key={label}
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-medium tracking-[0.02em] backdrop-blur-md ${
                        label === 'KOKO'
                          ? 'border-cyan-300/35 bg-cyan-400/10 font-mono text-cyan-200'
                          : 'border-white/[0.09] bg-white/[0.03] text-slate-300/90'
                      }`}
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </footer>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
