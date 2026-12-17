export type PaymentMethodId =
  | 'visa'
  | 'mastercard'
  | 'bank-transfer'
  | 'koko'
  | 'pay-at-store';

export interface PaymentMethodBadge {
  id: PaymentMethodId;
  label: string;
  ariaLabel: string;
  logoSrc?: string;
}

export const KOKO_LOGO_SRC = '/koko-logo.png';
export const KOKO_CUSTOMER_EDUCATION_URL =
  'https://paykoko.com/customer-education';

export const ACCEPTED_PAYMENT_METHODS: readonly PaymentMethodBadge[] = [
  {
    id: 'visa',
    label: 'Visa',
    ariaLabel: 'Visa accepted via PayHere',
  },
  {
    id: 'mastercard',
    label: 'Mastercard',
    ariaLabel: 'Mastercard accepted via PayHere',
  },
  {
    id: 'bank-transfer',
    label: 'Bank Transfer',
    ariaLabel: 'Bank Transfer accepted',
  },
  {
    id: 'koko',
    label: 'KOKO',
    ariaLabel: 'KOKO 3x installments accepted',
    logoSrc: KOKO_LOGO_SRC,
  },
  {
    id: 'pay-at-store',
    label: 'Pay at Store',
    ariaLabel: 'Pay at Store accepted at Nugegoda showroom',
  },
] as const;

export const PAYMENT_BADGE_LABELS = [
  'Visa',
  'Mastercard',
  'Bank Transfer',
  'KOKO',
  'Pay at Store',
] as const;

export const CART_PAYMENT_BADGES = PAYMENT_BADGE_LABELS;
export const FOOTER_PAYMENT_BADGES = PAYMENT_BADGE_LABELS;

/**
 * Returns true when a selling price is positive and eligible for the Koko 3x display.
 */
export function shouldShowKokoInstallment(totalAmountLkr: number): boolean {
  return Number.isFinite(totalAmountLkr) && totalAmountLkr > 0;
}

/**
 * Calculates one-third of the current Sri Lankan Rupee selling price for KOKO
 * 3x installments, rounded to the nearest whole rupee: Math.round(price / 3).
 */
export function calculateKokoInstallment(totalAmountLkr: number): number {
  if (!shouldShowKokoInstallment(totalAmountLkr)) {
    return 0;
  }
  return Math.round(totalAmountLkr / 3);
}

/**
 * Formats the KOKO 1/3 installment amount in Sri Lankan Rupees with commas.
 */
export function formatKokoInstallmentRs(totalAmountLkr: number): string {
  const installment = calculateKokoInstallment(totalAmountLkr);
  return `Rs. ${installment.toLocaleString('en-LK')}`;
}
