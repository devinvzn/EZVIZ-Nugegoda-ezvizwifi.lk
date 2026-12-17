import { Info } from 'lucide-react';
import {
  formatKokoInstallmentRs,
  KOKO_CUSTOMER_EDUCATION_URL,
  KOKO_LOGO_SRC,
  shouldShowKokoInstallment,
} from '../utils/paymentLogic';

export interface KokoInstallmentLineProps {
  price: number;
  size?: 'card' | 'pdp' | 'hero';
  theme?: 'dark' | 'light';
  className?: string;
  testId?: string;
  amountTestId?: string;
}

/**
 * Clean Koko 3-installment display:
 * `or pay in 3 × Rs. X,XXX with [Koko logo pill] ⓘ`
 * Renders nothing when selling price <= 0.
 */
export function KokoInstallmentLine({
  price,
  size = 'card',
  theme = 'dark',
  className = '',
  testId,
  amountTestId,
}: KokoInstallmentLineProps) {
  if (!shouldShowKokoInstallment(price)) {
    return null;
  }

  const formattedInstallment = formatKokoInstallmentRs(price);

  const containerSizeClass =
    size === 'pdp'
      ? 'gap-1.5 text-[13px] leading-snug'
      : size === 'hero'
        ? 'gap-1.5 text-xs leading-snug'
        : 'gap-1 text-[11px] leading-tight';

  const textToneClass =
    theme === 'light'
      ? 'text-[#475569]'
      : size === 'card'
        ? 'text-slate-400'
        : 'text-slate-300';

  const amountToneClass =
    theme === 'light'
      ? 'font-semibold text-[#0F172A]'
      : size === 'card'
        ? 'font-semibold text-slate-200'
        : 'font-semibold text-white';

  const logoHeightClass = size === 'pdp' ? 'h-[17px]' : 'h-4';

  const infoIconClass =
    theme === 'light'
      ? 'text-slate-500 hover:text-[#0F52BA] focus-visible:outline-[#0F52BA]'
      : 'text-slate-300/75 hover:text-white focus-visible:outline-cyan-300';

  return (
    <div
      data-testid={testId}
      className={`flex flex-wrap items-center ${containerSizeClass} ${textToneClass} ${className}`.trim()}
    >
      <span className="whitespace-nowrap">or pay in 3 ×</span>
      <span
        data-testid={amountTestId}
        className={`whitespace-nowrap tabular-nums ${amountToneClass}`}
      >
        {formattedInstallment}
      </span>
      <span className="whitespace-nowrap">with</span>
      <span className="inline-flex shrink-0 items-center justify-center rounded bg-white/95 px-1.5 py-0.5 shadow-[0_1px_4px_rgba(0,0,0,0.35)]">
        <img
          src={KOKO_LOGO_SRC}
          alt="Koko"
          draggable={false}
          className={`${logoHeightClass} w-auto object-contain select-none`}
        />
      </span>
      <a
        href={KOKO_CUSTOMER_EDUCATION_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Learn how Koko 3-installment payments work"
        title="Learn about Koko 3-installment payments"
        onClick={(e) => e.stopPropagation()}
        className={`inline-flex shrink-0 items-center justify-center rounded-full p-0.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 ${infoIconClass}`}
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </div>
  );
}
