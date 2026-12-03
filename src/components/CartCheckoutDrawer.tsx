import { FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  History,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { STORE_INFO } from '../data/products';
import {
  ShopifyCheckoutSuccess,
  ShopifyStoreStatus,
} from '../shopify/shopifyUtils';
import { createShopifyCheckout } from '../utils/shopifyClient';
import {
  buildWhatsAppCartMessage,
  buildWhatsAppUrl,
  calculateCartTotals,
  CartItem,
  CheckoutFormValues,
  CheckoutValidationErrors,
  DeliveryZone,
  formatLKR,
  getCartItemUnitPrice,
  getDeliveryZoneLabel,
  getPaymentMethodLabel,
  PaymentMethod,
  PlacedOrder,
  validateCheckoutForm,
} from '../utils/storeLogic';

export type DrawerStep = 'cart' | 'checkout' | 'confirmed' | 'history';

interface CartCheckoutDrawerProps {
  open: boolean;
  step: DrawerStep;
  onStepChange: (step: DrawerStep) => void;
  onClose: () => void;
  items: CartItem[];
  deliveryZone: DeliveryZone;
  onDeliveryZoneChange: (zone: DeliveryZone) => void;
  onUpdateQty: (key: string, nextQty: number) => void;
  onRemoveItem: (key: string) => void;
  onPlaceOrder: (form: CheckoutFormValues) => PlacedOrder;
  lastConfirmedOrder: PlacedOrder | null;
  orderHistory: PlacedOrder[];
  shopifyStatus?: ShopifyStoreStatus;
  onQuickWhatsAppCart: (message: string) => void;
}

const INITIAL_FORM: CheckoutFormValues = {
  fullName: '',
  phone: '',
  paymentMethod: 'cod',
  deliveryZone: 'colombo',
  district: 'Colombo — Nugegoda',
  address: '',
  notes: '',
};

const SRI_LANKA_DISTRICTS = [
  'Colombo — Nugegoda',
  'Colombo — Maharagama / Nawala',
  'Colombo — City & Dehiwala',
  'Gampaha',
  'Kalutara',
  'Kandy',
  'Galle',
  'Kurunegala',
  'Matara',
  'Other District',
];

export function CartCheckoutDrawer({
  open,
  step,
  onStepChange,
  onClose,
  items,
  deliveryZone,
  onDeliveryZoneChange,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  lastConfirmedOrder,
  orderHistory,
  shopifyStatus = { configured: false, connected: false },
  onQuickWhatsAppCart,
}: CartCheckoutDrawerProps) {
  const [form, setForm] = useState<CheckoutFormValues>({
    ...INITIAL_FORM,
    deliveryZone,
  });
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [copiedBank, setCopiedBank] = useState(false);
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const [copiedShopifyUrl, setCopiedShopifyUrl] = useState(false);
  const [shopifyLoading, setShopifyLoading] = useState(false);
  const [shopifyCheckout, setShopifyCheckout] =
    useState<ShopifyCheckoutSuccess | null>(null);
  const [shopifyError, setShopifyError] = useState<string | null>(null);

  useEffect(() => {
    setShopifyCheckout(null);
    setShopifyError(null);
  }, [items, open]);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      deliveryZone,
      paymentMethod:
        deliveryZone === 'pickup' && prev.paymentMethod === 'cod'
          ? 'store-pickup'
          : deliveryZone !== 'pickup' && prev.paymentMethod === 'store-pickup'
            ? 'cod'
            : prev.paymentMethod,
    }));
  }, [deliveryZone]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const totals = calculateCartTotals(items, deliveryZone);

  const handlePaymentSelect = (method: PaymentMethod) => {
    const nextZone: DeliveryZone =
      method === 'store-pickup'
        ? 'pickup'
        : form.deliveryZone === 'pickup'
          ? 'colombo'
          : form.deliveryZone;
    onDeliveryZoneChange(nextZone);
    setForm((prev) => ({
      ...prev,
      paymentMethod: method,
      deliveryZone: nextZone,
    }));
    setErrors((prev) => ({ ...prev, address: undefined, district: undefined }));
  };

  const handleZoneSelect = (zone: DeliveryZone) => {
    onDeliveryZoneChange(zone);
    setForm((prev) => ({
      ...prev,
      deliveryZone: zone,
      paymentMethod:
        zone === 'pickup'
          ? 'store-pickup'
          : prev.paymentMethod === 'store-pickup'
            ? 'cod'
            : prev.paymentMethod,
    }));
  };

  const handleCreateShopifyCheckout = async () => {
    if (items.length === 0) return;
    setShopifyLoading(true);
    setShopifyError(null);
    setShopifyCheckout(null);

    const response = await createShopifyCheckout({
      items: items.map((item) => ({
        sku: item.sku,
        name: item.name,
        quantity: item.quantity,
        shopifyVariantId: item.shopifyVariantId,
        variantLabel: item.variantLabel,
        includeInstallation: item.includeInstallation,
      })),
      deliveryZone: form.deliveryZone,
      customer: {
        fullName: form.fullName.trim() || undefined,
        phone: form.phone.trim() || undefined,
        district: form.district.trim() || undefined,
        address: form.address.trim() || undefined,
        notes: form.notes.trim() || undefined,
      },
    });

    setShopifyLoading(false);
    if (response.ok) {
      setShopifyCheckout(response);
    } else {
      setShopifyError(response.message);
    }
  };

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    if (form.paymentMethod === 'shopify') {
      void handleCreateShopifyCheckout();
      return;
    }
    const validationErrors = validateCheckoutForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    onPlaceOrder(form);
    setForm({ ...INITIAL_FORM, deliveryZone: 'colombo' });
  };

  const handleCopyText = async (
    text: string,
    setter: (value: boolean) => void
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      window.setTimeout(() => setter(false), 2500);
    } catch {
      setter(false);
    }
  };

  const activeReceiptMessage = lastConfirmedOrder
    ? buildWhatsAppCartMessage({
        items: lastConfirmedOrder.items,
        totals: lastConfirmedOrder.totals,
        deliveryZone: lastConfirmedOrder.customer.deliveryZone,
        orderNumber: lastConfirmedOrder.orderNumber,
        customer: lastConfirmedOrder.customer,
      })
    : '';

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="cart-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart and checkout"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key="cart-drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36, mass: 0.9 }}
            className="glass-drawer flex h-full w-full max-w-lg flex-col"
          >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-white/80 bg-white/55 px-6 py-4 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            {step === 'checkout' || step === 'history' ? (
              <button
                type="button"
                onClick={() => onStepChange('cart')}
                aria-label="Back to cart"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#475569] hover:bg-[#EEF1F5] hover:text-[#0F172A]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                {step === 'cart' && `Your Cart (${totals.itemCount})`}
                {step === 'checkout' && 'Checkout Details'}
                {step === 'confirmed' && 'Order Confirmed'}
                {step === 'history' && `Saved Orders (${orderHistory.length})`}
              </h2>
              <p className="text-xs text-[#475569]">
                {STORE_INFO.brandName} · {STORE_INFO.domain}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {orderHistory.length > 0 && step !== 'history' ? (
              <button
                type="button"
                onClick={() => onStepChange('history')}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E7EE] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F7F8FA] hover:text-[#0F172A] whitespace-nowrap"
              >
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Orders ({orderHistory.length})</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart drawer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#475569] hover:bg-[#EEF1F5] hover:text-[#0F172A]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* STEP 1: CART */}
          {step === 'cart' ? (
            items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#EEF1F5] text-[#475569]">
                  <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
                  Your cart is empty
                </h3>
                <p className="mt-1.5 max-w-xs text-sm text-[#475569]">
                  Add EZVIZ cameras, solar kits, or complete bundles to check
                  out online or order directly on WhatsApp.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#0F52BA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A3D91]"
                >
                  Browse Catalog
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Itemized List */}
                <ul className="divide-y divide-[#E2E7EE]">
                  {items.map((item) => {
                    const unitPrice = getCartItemUnitPrice(item);
                    const lineTotal = unitPrice * item.quantity;
                    return (
                      <li key={item.key} className="py-4 first:pt-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#0F172A]">
                              {item.name}
                            </p>
                            <p className="mt-0.5 text-xs text-[#475569]">
                              <span>{item.variantLabel}</span>
                              {item.includeInstallation ? (
                                <>
                                  <span className="mx-1.5" aria-hidden="true">
                                    ·
                                  </span>
                                  <span>+ On-Site Installation</span>
                                </>
                              ) : null}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remove ${item.name} from cart`}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#FEE2E2]/60 hover:text-[#B91C1C]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-4">
                          <div className="inline-flex items-center rounded-lg border border-[#E2E7EE]">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(item.key, item.quantity - 1)
                              }
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center text-[#0F172A] hover:bg-[#F7F8FA]"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="w-8 text-center font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(item.key, item.quantity + 1)
                              }
                              aria-label={`Increase quantity of ${item.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center text-[#0F172A] hover:bg-[#F7F8FA]"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <p className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                            {formatLKR(lineTotal)}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {/* Delivery Zone Selection */}
                <div className="border-t border-[#E2E7EE] pt-5">
                  <p className="text-xs font-semibold text-[#0F172A]">
                    Delivery or Pickup Method
                  </p>
                  <div className="mt-2.5 grid grid-cols-1 gap-2">
                    {(
                      [
                        {
                          id: 'colombo',
                          title: 'Colombo & Suburbs Dispatch',
                          detail: `Same-day / Next-day · Free above ${formatLKR(
                            STORE_INFO.freeDeliveryThreshold
                          )}`,
                        },
                        {
                          id: 'islandwide',
                          title: 'Islandwide Courier',
                          detail: `1–3 working days · Flat ${formatLKR(
                            STORE_INFO.islandwideDeliveryFee
                          )}`,
                        },
                        {
                          id: 'pickup',
                          title: 'Nugegoda Showroom Pickup',
                          detail: 'Ready in 30 mins · 75A Mirihana Rd, Nugegoda (Free)',
                        },
                      ] as const
                    ).map((option) => {
                      const active = deliveryZone === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => handleZoneSelect(option.id)}
                          aria-pressed={active}
                          className={`flex flex-col items-start rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                            active
                              ? 'border-[#0F52BA] bg-[#0F52BA]/5'
                              : 'border-[#E2E7EE] bg-white hover:border-[#CBD5E1]'
                          }`}
                        >
                          <span className="text-xs font-semibold text-[#0F172A]">
                            {option.title}
                          </span>
                          <span className="mt-0.5 text-xs text-[#475569]">
                            {option.detail}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Totals Breakdown */}
                <div className="space-y-2 rounded-lg bg-[#F7F8FA] p-4 text-sm">
                  <div className="flex items-center justify-between text-[#475569]">
                    <span>Hardware Subtotal</span>
                    <span className="font-mono tabular-nums text-[#0F172A]">
                      {formatLKR(totals.hardwareSubtotal)}
                    </span>
                  </div>
                  {totals.installationSubtotal > 0 ? (
                    <div className="flex items-center justify-between text-[#475569]">
                      <span>On-Site Installation</span>
                      <span className="font-mono tabular-nums text-[#0F172A]">
                        {formatLKR(totals.installationSubtotal)}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between text-[#475569]">
                    <span>Delivery Fee</span>
                    <span className="font-mono tabular-nums text-[#0F172A]">
                      {totals.deliveryFee === 0
                        ? 'FREE'
                        : formatLKR(totals.deliveryFee)}
                    </span>
                  </div>
                  {totals.amountToFreeDelivery > 0 ? (
                    <p className="pt-1 text-xs text-[#0F52BA]">
                      Add {formatLKR(totals.amountToFreeDelivery)} more to unlock
                      free Colombo delivery.
                    </p>
                  ) : null}
                  <div className="flex items-center justify-between border-t border-[#E2E7EE] pt-3 text-base font-bold text-[#0F172A]">
                    <span>Total Payable</span>
                    <span
                      data-testid="cart-grand-total"
                      className="font-mono tabular-nums"
                    >
                      {formatLKR(totals.grandTotal)}
                    </span>
                  </div>
                </div>
              </div>
            )
          ) : null}

          {/* STEP 2: FULL CHECKOUT FORM */}
          {step === 'checkout' ? (
            <form
              id="checkout-form"
              onSubmit={handleSubmitOrder}
              noValidate
              className="space-y-5"
            >
              {/* Payment Method */}
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">
                  Payment Method
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'cod', label: 'Cash on Delivery' },
                      { id: 'bank-transfer', label: 'Bank Transfer' },
                      { id: 'store-pickup', label: 'Store Pickup' },
                      { id: 'shopify', label: 'Shopify Checkout' },
                    ] as const
                  ).map((method) => {
                    const active = form.paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => {
                          setShopifyError(null);
                          handlePaymentSelect(method.id);
                        }}
                        aria-pressed={active}
                        className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'border-[#0F52BA] bg-[#0F52BA] text-white'
                            : 'border-[#E2E7EE] bg-white text-[#0F172A] hover:bg-[#F7F8FA]'
                        }`}
                      >
                        {method.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {form.paymentMethod === 'shopify' ? (
                <div
                  data-testid="shopify-checkout-panel"
                  className="space-y-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 text-xs text-[#0F172A]"
                >
                  <div className="flex items-start gap-2.5">
                    <Store
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#0F52BA]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#0F172A]">
                        {shopifyStatus.connected
                          ? `Connected to ${shopifyStatus.shopName || shopifyStatus.storeDomain}`
                          : 'Shopify Storefront Checkout'}
                      </p>
                      {shopifyStatus.connected ? (
                        <p className="mt-1 leading-relaxed text-[#475569]">
                          Create a secure hosted Shopify checkout cart with your
                          selected EZVIZ items, delivery preference, and
                          optional installation notes.
                        </p>
                      ) : (
                        <p className="mt-1 leading-relaxed text-[#475569]">
                          Add{' '}
                          <span className="font-mono text-[11px] font-semibold text-[#0F172A]">
                            SHOPIFY_STORE_DOMAIN
                          </span>{' '}
                          and{' '}
                          <span className="font-mono text-[11px] font-semibold text-[#0F172A]">
                            SHOPIFY_STOREFRONT_ACCESS_TOKEN
                          </span>{' '}
                          in AI Studio Secrets to enable live Shopify inventory
                          sync and hosted Shopify Checkout.
                        </p>
                      )}
                    </div>
                  </div>

                  {shopifyError ? (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{shopifyError}</span>
                    </div>
                  ) : null}

                  {shopifyCheckout ? (
                    <div className="space-y-3 rounded-lg border border-[#15803D]/30 bg-[#15803D]/5 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#15803D]">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Shopify Cart Ready ({shopifyCheckout.matchedItemCount}{' '}
                          {shopifyCheckout.matchedItemCount === 1 ? 'item' : 'items'})
                        </span>
                        <span className="font-mono text-xs font-bold text-[#0F172A] tabular-nums">
                          {shopifyCheckout.currencyCode}{' '}
                          {Number(shopifyCheckout.totalAmount).toLocaleString('en-LK')}
                        </span>
                      </div>
                      {shopifyCheckout.unmatchedItems.length > 0 ? (
                        <p className="text-[11px] text-[#475569]">
                          Not yet matched in Shopify SKUs:{' '}
                          {shopifyCheckout.unmatchedItems.join(', ')}
                        </p>
                      ) : null}
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <a
                          href={shopifyCheckout.checkoutUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] whitespace-nowrap"
                        >
                          <span>Open Official Shopify Checkout</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              shopifyCheckout.checkoutUrl,
                              setCopiedShopifyUrl
                            )
                          }
                          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F7F8FA] whitespace-nowrap"
                        >
                          {copiedShopifyUrl ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
                              <span>Copy Link</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {form.paymentMethod === 'bank-transfer' ? (
                <div className="rounded-lg border border-[#E2E7EE] bg-[#F7F8FA] p-4 text-xs text-[#0F172A]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">
                      Commercial Bank Transfer Details
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText(
                          STORE_INFO.bankDetails.accountNumber,
                          setCopiedBank
                        )
                      }
                      className="inline-flex items-center gap-1 font-medium text-[#0F52BA] hover:underline"
                    >
                      {copiedBank ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy Account No</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-2 text-[#475569]">
                    {STORE_INFO.bankDetails.bankName} ·{' '}
                    {STORE_INFO.bankDetails.branch}
                  </p>
                  <p className="mt-1 font-mono font-semibold tabular-nums">
                    A/C: {STORE_INFO.bankDetails.accountNumber}
                  </p>
                  <p className="mt-0.5 text-[#475569]">
                    Name: {STORE_INFO.bankDetails.accountName}
                  </p>
                  <p className="mt-2 text-[#475569]">
                    Send your transfer slip via WhatsApp after placing the order
                    for instant dispatch.
                  </p>
                </div>
              ) : null}

              {/* Customer Contact */}
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, fullName: e.target.value }));
                      if (errors.fullName)
                        setErrors((prev) => ({ ...prev, fullName: undefined }));
                    }}
                    placeholder="e.g. Kasun Perera"
                    aria-invalid={Boolean(errors.fullName)}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F52BA] focus:outline-none"
                  />
                  {errors.fullName ? (
                    <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                      {errors.fullName}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    Mobile / WhatsApp Number
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, phone: e.target.value }));
                      if (errors.phone)
                        setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder="074 285 4085"
                    aria-invalid={Boolean(errors.phone)}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-mono text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F52BA] focus:outline-none"
                  />
                  {errors.phone ? (
                    <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                      {errors.phone}
                    </p>
                  ) : null}
                </div>

                {form.deliveryZone !== 'pickup' ? (
                  <>
                    <div>
                      <label
                        htmlFor="checkout-district"
                        className="block text-xs font-semibold text-[#0F172A]"
                      >
                        City / District
                      </label>
                      <select
                        id="checkout-district"
                        value={form.district}
                        onChange={(e) => {
                          const val = e.target.value;
                          const isColombo = val.startsWith('Colombo');
                          handleZoneSelect(isColombo ? 'colombo' : 'islandwide');
                          setForm((prev) => ({ ...prev, district: val }));
                          if (errors.district)
                            setErrors((prev) => ({ ...prev, district: undefined }));
                        }}
                        aria-invalid={Boolean(errors.district)}
                        className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0F52BA] focus:outline-none"
                      >
                        {SRI_LANKA_DISTRICTS.map((dist) => (
                          <option key={dist} value={dist}>
                            {dist}
                          </option>
                        ))}
                      </select>
                      {errors.district ? (
                        <p
                          role="alert"
                          className="mt-1 text-xs font-medium text-[#B91C1C]"
                        >
                          {errors.district}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-address"
                        className="block text-xs font-semibold text-[#0F172A]"
                      >
                        Delivery Street Address
                      </label>
                      <textarea
                        id="checkout-address"
                        rows={2}
                        value={form.address}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, address: e.target.value }));
                          if (errors.address)
                            setErrors((prev) => ({ ...prev, address: undefined }));
                        }}
                        placeholder="House / Shop No, Street Name, Nearest Landmark"
                        aria-invalid={Boolean(errors.address)}
                        className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F52BA] focus:outline-none"
                      />
                      {errors.address ? (
                        <p
                          role="alert"
                          className="mt-1 text-xs font-medium text-[#B91C1C]"
                        >
                          {errors.address}
                        </p>
                      ) : null}
                    </div>
                  </>
                ) : (
                  <div className="rounded-lg border border-[#E2E7EE] bg-[#F7F8FA] p-4 text-xs text-[#475569]">
                    <p className="font-semibold text-[#0F172A]">
                      Pickup Location: {STORE_INFO.brandName}
                    </p>
                    <p className="mt-1">{STORE_INFO.addressLine1}</p>
                    <p className="mt-0.5">{STORE_INFO.hoursWeekday}</p>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="checkout-notes"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    Order or Installation Notes (Optional)
                  </label>
                  <input
                    id="checkout-notes"
                    type="text"
                    value={form.notes}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, notes: e.target.value }))
                    }
                    placeholder="Preferred delivery window or gate mounting height"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F52BA] focus:outline-none"
                  />
                </div>
              </div>

              {/* Order Summary Recap */}
              <div className="rounded-lg border border-[#E2E7EE] bg-[#F7F8FA] p-4 text-xs">
                <div className="flex items-center justify-between text-[#475569]">
                  <span>
                    {totals.itemCount}{' '}
                    {totals.itemCount === 1 ? 'item' : 'items'} ·{' '}
                    {getDeliveryZoneLabel(form.deliveryZone)}
                  </span>
                  <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
                    {formatLKR(totals.grandTotal)}
                  </span>
                </div>
              </div>
            </form>
          ) : null}

          {/* STEP 3: ORDER CONFIRMED RECEIPT */}
          {step === 'confirmed' && lastConfirmedOrder ? (
            <div className="space-y-6">
              <div className="rounded-xl border border-[#15803D]/25 bg-[#15803D]/5 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-6 w-6 shrink-0 text-[#15803D]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono text-xs font-semibold text-[#15803D]">
                      Order #{lastConfirmedOrder.orderNumber} Confirmed
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-[#0F172A]">
                      Thank you, {lastConfirmedOrder.customer.fullName}
                    </h3>
                    <p className="mt-1 text-sm text-[#475569]">
                      Your order is logged for{' '}
                      {getPaymentMethodLabel(
                        lastConfirmedOrder.customer.paymentMethod
                      )}
                      . Send the confirmation message below on WhatsApp for
                      fastest same-day dispatch from Nugegoda.
                    </p>
                  </div>
                </div>
              </div>

              {/* Receipt Summary */}
              <div className="rounded-lg border border-[#E2E7EE] p-4 text-sm">
                <p className="text-xs font-semibold text-[#0F172A]">
                  Order Summary
                </p>
                <ul className="mt-3 divide-y divide-[#E2E7EE] text-xs">
                  {lastConfirmedOrder.items.map((item) => (
                    <li
                      key={item.key}
                      className="flex items-start justify-between gap-3 py-2"
                    >
                      <span className="text-[#0F172A]">
                        {item.name} ({item.variantLabel}
                        {item.includeInstallation ? ' + Install' : ''}) ×{' '}
                        {item.quantity}
                      </span>
                      <span className="font-mono font-medium text-[#0F172A] tabular-nums whitespace-nowrap">
                        {formatLKR(getCartItemUnitPrice(item) * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between border-t border-[#E2E7EE] pt-3 font-semibold text-[#0F172A]">
                  <span>Total Payable</span>
                  <span className="font-mono tabular-nums">
                    {formatLKR(lastConfirmedOrder.totals.grandTotal)}
                  </span>
                </div>
              </div>

              {/* WhatsApp Confirmation Dispatch */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#0F172A]">
                  WhatsApp Dispatch Message
                </p>
                <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#E2E7EE] bg-[#F7F8FA] p-3.5 font-mono text-[11px] leading-relaxed text-[#0F172A]">
                  {activeReceiptMessage}
                </pre>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <a
                    href={buildWhatsAppUrl(activeReceiptMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#166534] whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Send Order on WhatsApp</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(activeReceiptMessage, setCopiedReceipt)
                    }
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#E2E7EE] px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-[#F7F8FA] whitespace-nowrap"
                  >
                    {copiedReceipt ? (
                      <>
                        <Check className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-[#475569]" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {/* STEP 4: ORDER HISTORY */}
          {step === 'history' ? (
            orderHistory.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#475569]">
                No orders placed yet from this browser.
              </p>
            ) : (
              <div className="space-y-4">
                {orderHistory.map((order) => {
                  const waMessage = buildWhatsAppCartMessage({
                    items: order.items,
                    totals: order.totals,
                    deliveryZone: order.customer.deliveryZone,
                    orderNumber: order.orderNumber,
                    customer: order.customer,
                  });
                  return (
                    <div
                      key={order.orderNumber}
                      className="rounded-lg border border-[#E2E7EE] bg-white p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#0F52BA]">
                          Order #{order.orderNumber}
                        </span>
                        <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
                          {formatLKR(order.totals.grandTotal)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#475569]">
                        {order.customer.fullName} ·{' '}
                        {getPaymentMethodLabel(order.customer.paymentMethod)}
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">
                        {order.items
                          .map((i) => `${i.name} × ${i.quantity}`)
                          .join(', ')}
                      </p>
                      <div className="mt-3">
                        <a
                          href={buildWhatsAppUrl(waMessage)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Follow up on WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : null}
        </div>

        {/* Drawer Footer Actions */}
        {step === 'cart' && items.length > 0 ? (
          <div className="space-y-2.5 border-t border-white/80 bg-white/65 px-6 py-4 backdrop-blur-xl">
            <button
              type="button"
              onClick={() => onStepChange('checkout')}
              className="glass-primary-btn inline-flex min-h-[46px] w-full items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-all whitespace-nowrap"
            >
              Proceed to Checkout · {formatLKR(totals.grandTotal)}
            </button>

            <button
              type="button"
              data-testid="cart-shopify-checkout-btn"
              onClick={() => {
                setForm((prev) => ({ ...prev, paymentMethod: 'shopify' }));
                onStepChange('checkout');
                if (shopifyStatus.connected) {
                  void handleCreateShopifyCheckout();
                }
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#0F52BA]/40 bg-white/85 px-5 py-2.5 text-sm font-semibold text-[#0F52BA] transition-colors hover:bg-[#0F52BA] hover:text-white whitespace-nowrap"
            >
              <Store className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {shopifyStatus.connected
                  ? 'Checkout via Shopify Store'
                  : 'Connect & Checkout via Shopify'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                const msg = buildWhatsAppCartMessage({
                  items,
                  totals,
                  deliveryZone,
                });
                onQuickWhatsAppCart(msg);
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#15803D]/55 bg-white/75 px-5 py-2.5 text-sm font-semibold text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Quick Order Full Cart on WhatsApp</span>
            </button>
          </div>
        ) : null}

        {step === 'checkout' ? (
          <div className="border-t border-white/80 bg-white/65 px-6 py-4 backdrop-blur-xl">
            <button
              type="submit"
              form="checkout-form"
              disabled={
                form.paymentMethod === 'shopify' &&
                (shopifyLoading || !shopifyStatus.connected)
              }
              className="glass-primary-btn inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
            >
              {form.paymentMethod === 'shopify' ? (
                shopifyLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Creating Shopify Checkout...</span>
                  </>
                ) : shopifyStatus.connected ? (
                  <>
                    <Store className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Generate Shopify Checkout · {formatLKR(totals.grandTotal)}
                    </span>
                  </>
                ) : (
                  <span>Add Shopify Secrets to Activate Checkout</span>
                )
              ) : (
                <span>Place Order · {formatLKR(totals.grandTotal)}</span>
              )}
            </button>
          </div>
        ) : null}

        {step === 'confirmed' ? (
          <div className="border-t border-white/80 bg-white/65 px-6 py-4 backdrop-blur-xl">
            <button
              type="button"
              onClick={onClose}
              className="glass-subtle inline-flex min-h-[44px] w-full items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-white/85"
            >
              Continue Shopping
            </button>
          </div>
        ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
