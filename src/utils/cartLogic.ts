import {
  buildValidatedCartCreateLines,
  isValidShopifyVariantGid,
  SERVICE_CHARGE_PRODUCT_HANDLE,
} from '../shopify/shopifyUtils';

export type CartPaymentMethod = 'standard' | 'koko';

export const KOKO_SERVICE_CHARGE_RATE = 0.12;
export const KOKO_PAYMENT_PREFERENCE_NOTE = 'Payment Preference: Koko';
export const KOKO_PAYMENT_PREFERENCE_ATTRIBUTE = {
  key: 'Payment Preference',
  value: 'Koko',
} as const;

export interface LuxuryCartLine {
  id: string;
  productId: string;
  productHandle: string;
  title: string;
  variantId: string;
  variantTitle: string;
  shopifyVariantId?: string;
  sku: string;
  image: string;
  unitPrice: number;
  linePrice: number;
  quantity: number;
  availableForSale: boolean;
  quantityAvailable: number | null;
  currencyCode: string;
}

export interface CartPaymentTotals {
  totalQuantity: number;
  merchandiseSubtotal: number;
  serviceChargeAmount: number;
  finalTotal: number;
  kokoInstallmentAmount: number;
}

export interface ShopifyCheckoutPayloadResult {
  lines: Array<{ merchandiseId: string; quantity: number }>;
  note?: string;
  attributes?: Array<{ key: string; value: string }>;
  merchandiseSubtotal: number;
  serviceChargeAmount: number;
  finalTotal: number;
  includedServiceChargeLine: boolean;
  missingServiceChargeVariant: boolean;
}

export const MAX_CART_LINE_QTY = 20;

export function parseStoredCartPaymentMethod(raw: unknown): CartPaymentMethod {
  return raw === 'koko' ? 'koko' : 'standard';
}

export function isServiceChargeCartLine(
  line: Pick<LuxuryCartLine, 'productHandle' | 'variantId' | 'shopifyVariantId'>,
  serviceChargeVariantId?: string | null
): boolean {
  const handle = (line.productHandle ?? '').trim().toLowerCase();
  if (handle === SERVICE_CHARGE_PRODUCT_HANDLE) {
    return true;
  }
  if (serviceChargeVariantId) {
    const target = serviceChargeVariantId.trim();
    if (
      line.shopifyVariantId?.trim() === target ||
      line.variantId?.trim() === target
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Strips any internal service-charge line so merchandise subtotals, item counts,
 * and visible cart items strictly reflect real products only.
 */
export function filterMerchandiseCartLines(
  lines: readonly LuxuryCartLine[],
  serviceChargeVariantId?: string | null
): LuxuryCartLine[] {
  return lines.filter(
    (line) => !isServiceChargeCartLine(line, serviceChargeVariantId)
  );
}

export function formatCartLkr(amount: number): string {
  const safe = Number.isFinite(amount) && amount > 0 ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString('en-LK')}`;
}

export function formatCartItemCount(count: number): string {
  const safe = Number.isFinite(count) && count > 0 ? Math.round(count) : 0;
  return safe === 1 ? '1 item' : `${safe} items`;
}

export function shouldShowVariantLabel(
  variantTitle: string | undefined | null
): boolean {
  if (!variantTitle) return false;
  const cleaned = variantTitle.trim();
  if (!cleaned) return false;
  return cleaned.toLowerCase() !== 'default title';
}

export function getEffectiveMaxQuantity(line: {
  quantityAvailable?: number | null;
  availableForSale?: boolean;
}): number {
  if (line.availableForSale === false) {
    return 0;
  }
  if (
    typeof line.quantityAvailable === 'number' &&
    Number.isFinite(line.quantityAvailable)
  ) {
    return Math.max(
      0,
      Math.min(MAX_CART_LINE_QTY, Math.floor(line.quantityAvailable))
    );
  }
  return MAX_CART_LINE_QTY;
}

export function clampCartQuantity(
  requestedQty: number,
  quantityAvailable?: number | null,
  availableForSale = true
): { quantity: number; cappedAtStock: boolean; maxAllowed: number } {
  const maxAllowed = getEffectiveMaxQuantity({
    quantityAvailable,
    availableForSale,
  });
  if (maxAllowed <= 0) {
    return { quantity: 0, cappedAtStock: true, maxAllowed: 0 };
  }
  const normalized = Number.isFinite(requestedQty)
    ? Math.max(1, Math.round(requestedQty))
    : 1;
  const clamped = Math.min(maxAllowed, normalized);
  const cappedAtStock = normalized > maxAllowed;
  return { quantity: clamped, cappedAtStock, maxAllowed };
}

export function calculateLuxuryCartSummary(
  lines: readonly LuxuryCartLine[],
  serviceChargeVariantId?: string | null
): {
  totalQuantity: number;
  subtotal: number;
} {
  const merchandiseLines = filterMerchandiseCartLines(
    lines,
    serviceChargeVariantId
  );
  let totalQuantity = 0;
  let subtotal = 0;
  for (const line of merchandiseLines) {
    const qty = Math.max(0, Math.round(line.quantity));
    const price = Math.max(0, Math.round(line.unitPrice));
    totalQuantity += qty;
    subtotal += price * qty;
  }
  return { totalQuantity, subtotal };
}

/**
 * Calculates the dynamic payment-method-based Service Charge and final total.
 * - `merchandiseSubtotal` strictly excludes any service-charge line.
 * - When `koko` is selected: `serviceChargeAmount = Math.round(merchandiseSubtotal * 0.12)`
 *   and `kokoInstallmentAmount = Math.ceil(finalTotal / 3)`.
 * - When `standard` is selected: `serviceChargeAmount = 0`.
 */
export function calculateCartTotalsByPaymentMethod(
  lines: readonly LuxuryCartLine[],
  paymentMethod: CartPaymentMethod,
  serviceChargeVariantId?: string | null
): CartPaymentTotals {
  const { totalQuantity, subtotal: merchandiseSubtotal } =
    calculateLuxuryCartSummary(lines, serviceChargeVariantId);
  const serviceChargeAmount =
    paymentMethod === 'koko' && merchandiseSubtotal > 0
      ? Math.round(merchandiseSubtotal * KOKO_SERVICE_CHARGE_RATE)
      : 0;
  const finalTotal = merchandiseSubtotal + serviceChargeAmount;
  const kokoInstallmentAmount =
    finalTotal > 0 ? Math.ceil(finalTotal / 3) : 0;

  return {
    totalQuantity,
    merchandiseSubtotal,
    serviceChargeAmount,
    finalTotal,
    kokoInstallmentAmount,
  };
}

/**
 * Builds the Shopify `cartCreate` checkout payload for the selected payment method.
 * - Never includes the service-charge line when `standard` is selected.
 * - When `koko` is selected and `serviceChargeAmount > 0`:
 *   appends `{ merchandiseId: serviceChargeVariantId, quantity: serviceChargeAmount }`
 *   (if the variant ID is available) and attaches `Payment Preference: Koko`.
 */
export function buildShopifyCheckoutPayload(
  lines: readonly LuxuryCartLine[],
  paymentMethod: CartPaymentMethod,
  serviceChargeVariantId?: string | null
): ShopifyCheckoutPayloadResult {
  const merchandiseLines = filterMerchandiseCartLines(
    lines,
    serviceChargeVariantId
  );
  const totals = calculateCartTotalsByPaymentMethod(
    merchandiseLines,
    paymentMethod,
    serviceChargeVariantId
  );

  const checkoutLines = buildValidatedCartCreateLines(
    merchandiseLines.map((line) => ({
      merchandiseId: line.shopifyVariantId,
      quantity: line.quantity,
    }))
  );

  if (paymentMethod !== 'koko') {
    return {
      lines: checkoutLines,
      merchandiseSubtotal: totals.merchandiseSubtotal,
      serviceChargeAmount: 0,
      finalTotal: totals.merchandiseSubtotal,
      includedServiceChargeLine: false,
      missingServiceChargeVariant: false,
    };
  }

  let includedServiceChargeLine = false;
  let missingServiceChargeVariant = false;

  if (totals.serviceChargeAmount > 0 && checkoutLines.length > 0) {
    if (isValidShopifyVariantGid(serviceChargeVariantId)) {
      checkoutLines.push({
        merchandiseId: serviceChargeVariantId.trim(),
        quantity: totals.serviceChargeAmount,
      });
      includedServiceChargeLine = true;
    } else {
      missingServiceChargeVariant = true;
    }
  }

  return {
    lines: checkoutLines,
    note: KOKO_PAYMENT_PREFERENCE_NOTE,
    attributes: [{ ...KOKO_PAYMENT_PREFERENCE_ATTRIBUTE }],
    merchandiseSubtotal: totals.merchandiseSubtotal,
    serviceChargeAmount: totals.serviceChargeAmount,
    finalTotal: totals.finalTotal,
    includedServiceChargeLine,
    missingServiceChargeVariant,
  };
}

export function upsertLocalCartLine(
  lines: LuxuryCartLine[],
  incoming: Omit<LuxuryCartLine, 'linePrice'>
): { lines: LuxuryCartLine[]; cappedAtStock: boolean } {
  const existing = lines.find((line) => line.id === incoming.id);
  if (existing) {
    const targetQty = existing.quantity + Math.max(1, incoming.quantity);
    const { quantity, cappedAtStock } = clampCartQuantity(
      targetQty,
      incoming.quantityAvailable ?? existing.quantityAvailable,
      incoming.availableForSale
    );
    if (quantity <= 0) {
      return { lines, cappedAtStock: true };
    }
    return {
      lines: lines.map((line) =>
        line.id === incoming.id
          ? {
              ...line,
              quantity,
              unitPrice: incoming.unitPrice,
              linePrice: incoming.unitPrice * quantity,
              quantityAvailable:
                incoming.quantityAvailable ?? line.quantityAvailable,
              availableForSale: incoming.availableForSale,
            }
          : line
      ),
      cappedAtStock,
    };
  }

  const { quantity, cappedAtStock } = clampCartQuantity(
    incoming.quantity,
    incoming.quantityAvailable,
    incoming.availableForSale
  );
  if (quantity <= 0) {
    return { lines, cappedAtStock: true };
  }

  const newLine: LuxuryCartLine = {
    ...incoming,
    quantity,
    linePrice: incoming.unitPrice * quantity,
  };
  return {
    lines: [...lines, newLine],
    cappedAtStock,
  };
}

export function updateLocalCartLineQty(
  lines: LuxuryCartLine[],
  lineId: string,
  requestedQty: number
): { lines: LuxuryCartLine[]; cappedAtStock: boolean } {
  if (requestedQty <= 0) {
    return {
      lines: lines.filter((line) => line.id !== lineId),
      cappedAtStock: false,
    };
  }

  let cappedAtStock = false;
  const nextLines = lines.map((line) => {
    if (line.id !== lineId) return line;
    const clamped = clampCartQuantity(
      requestedQty,
      line.quantityAvailable,
      line.availableForSale
    );
    cappedAtStock = clamped.cappedAtStock;
    const finalQty = Math.max(1, clamped.quantity);
    return {
      ...line,
      quantity: finalQty,
      linePrice: line.unitPrice * finalQty,
    };
  });

  return { lines: nextLines, cappedAtStock };
}

export function removeLocalCartLine(
  lines: LuxuryCartLine[],
  lineId: string
): LuxuryCartLine[] {
  return lines.filter((line) => line.id !== lineId);
}

export function buildLuxuryCartWhatsAppMessage(
  lines: LuxuryCartLine[],
  subtotal: number,
  options?: {
    paymentMethod?: CartPaymentMethod;
    serviceChargeAmount?: number;
    finalTotal?: number;
  }
): string {
  const merchandiseLines = filterMerchandiseCartLines(lines);
  const itemLines = merchandiseLines.map((item, idx) => {
    const variantPart = shouldShowVariantLabel(item.variantTitle)
      ? ` (${item.variantTitle})`
      : '';
    return `${idx + 1}. ${item.title}${variantPart} x ${item.quantity} — ${formatCartLkr(
      item.linePrice
    )}`;
  });

  const paymentMethod = options?.paymentMethod ?? 'standard';
  const serviceChargeAmount =
    paymentMethod === 'koko'
      ? Math.max(0, Math.round(options?.serviceChargeAmount ?? 0))
      : 0;
  const finalTotal =
    typeof options?.finalTotal === 'number'
      ? Math.max(0, Math.round(options.finalTotal))
      : subtotal + serviceChargeAmount;

  const summaryLines = [`Subtotal: ${formatCartLkr(subtotal)}`];
  if (paymentMethod === 'koko' && serviceChargeAmount > 0) {
    summaryLines.push(`Service Charge: ${formatCartLkr(serviceChargeAmount)}`);
    summaryLines.push(`Total: ${formatCartLkr(finalTotal)}`);
    summaryLines.push('Payment Preference: Koko (Pay in 3 Installments)');
  }

  return [
    'Hi EZVIZ WiFi Nugegoda (ezvizwifi.lk), I would like to complete my cart order:',
    '',
    ...itemLines,
    '',
    ...summaryLines,
    'Please confirm islandwide delivery / pickup availability.',
  ].join('\n');
}
