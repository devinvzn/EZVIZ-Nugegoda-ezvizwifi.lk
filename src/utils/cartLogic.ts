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

export const MAX_CART_LINE_QTY = 20;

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

export function calculateLuxuryCartSummary(lines: LuxuryCartLine[]): {
  totalQuantity: number;
  subtotal: number;
} {
  let totalQuantity = 0;
  let subtotal = 0;
  for (const line of lines) {
    const qty = Math.max(0, Math.round(line.quantity));
    const price = Math.max(0, Math.round(line.unitPrice));
    totalQuantity += qty;
    subtotal += price * qty;
  }
  return { totalQuantity, subtotal };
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
  subtotal: number
): string {
  const itemLines = lines.map((item, idx) => {
    const variantPart = shouldShowVariantLabel(item.variantTitle)
      ? ` (${item.variantTitle})`
      : '';
    return `${idx + 1}. ${item.title}${variantPart} x ${item.quantity} — ${formatCartLkr(
      item.linePrice
    )}`;
  });

  return [
    'Hi EZVIZ WiFi Nugegoda (ezvizwifi.lk), I would like to complete my cart order:',
    '',
    ...itemLines,
    '',
    `Subtotal: ${formatCartLkr(subtotal)}`,
    'Please confirm islandwide delivery / pickup availability.',
  ].join('\n');
}
