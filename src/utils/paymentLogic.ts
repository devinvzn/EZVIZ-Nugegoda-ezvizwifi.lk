export const CART_PAYMENT_BADGES = [
  'VISA / Mastercard',
  'KOKO',
  'Cash on Delivery',
  'Store Pickup',
] as const;

export const FOOTER_PAYMENT_BADGES = [
  'Visa',
  'Mastercard',
  'KOKO',
  'COD',
  'Store Pickup',
] as const;

/**
 * Calculates one-third of a Sri Lankan Rupee total for KOKO 3x 0% installments.
 */
export function calculateKokoInstallment(totalAmountLkr: number): number {
  if (!Number.isFinite(totalAmountLkr) || totalAmountLkr <= 0) {
    return 0;
  }
  return Math.round(totalAmountLkr / 3);
}

/**
 * Formats the KOKO 1/3 installment amount in Sri Lankan Rupees (e.g. "Rs. 8,167").
 */
export function formatKokoInstallmentRs(totalAmountLkr: number): string {
  const installment = calculateKokoInstallment(totalAmountLkr);
  return `Rs. ${installment.toLocaleString('en-LK')}`;
}
