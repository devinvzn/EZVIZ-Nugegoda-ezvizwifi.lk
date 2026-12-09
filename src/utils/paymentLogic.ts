export type PaymentMethodId =
  | 'visa'
  | 'mastercard'
  | 'lankaqr'
  | 'bank-transfer'
  | 'koko'
  | 'pay-at-store';

export interface PaymentMethodBadge {
  id: PaymentMethodId;
  label: string;
  ariaLabel: string;
  logoSrc?: string;
}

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
    id: 'lankaqr',
    label: 'LankaQR',
    ariaLabel: 'LankaQR accepted via PayHere',
  },
  {
    id: 'bank-transfer',
    label: 'Bank Transfer',
    ariaLabel: 'Bank Transfer accepted',
  },
  {
    id: 'koko',
    label: 'KOKO',
    ariaLabel: 'KOKO 3x installments accepted (includes 12% Koko fee)',
    logoSrc: '/images/koko-logo.png',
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
  'LankaQR',
  'Bank Transfer',
  'KOKO',
  'Pay at Store',
] as const;

export const CART_PAYMENT_BADGES = PAYMENT_BADGE_LABELS;
export const FOOTER_PAYMENT_BADGES = PAYMENT_BADGE_LABELS;

export const KOKO_FEE_PERCENT = 12;
export const KOKO_FEE_MULTIPLIER = 1 + KOKO_FEE_PERCENT / 100;

/**
 * Calculates one-third of a Sri Lankan Rupee total for KOKO 3x installments,
 * including the 12% Koko convenience fee: Math.round((price * 1.12) / 3).
 */
export function calculateKokoInstallment(totalAmountLkr: number): number {
  if (!Number.isFinite(totalAmountLkr) || totalAmountLkr <= 0) {
    return 0;
  }
  return Math.round((totalAmountLkr * KOKO_FEE_MULTIPLIER) / 3);
}

/**
 * Formats the KOKO 1/3 installment amount (incl. 12% Koko fee) in Sri Lankan Rupees.
 */
export function formatKokoInstallmentRs(totalAmountLkr: number): string {
  const installment = calculateKokoInstallment(totalAmountLkr);
  return `Rs. ${installment.toLocaleString('en-LK')}`;
}
