import {
  ACCEPTED_PAYMENT_METHODS,
  type PaymentMethodId,
} from '../utils/paymentLogic';

interface PaymentBadgesStripProps {
  /** Compact variants fit comfortably inside the Cart Drawer footer or PDP column; default fits the main Horizon Footer. */
  variant?: 'footer' | 'cart' | 'pdp';
  testId?: string;
  ariaLabel?: string;
  className?: string;
}

function PaymentBadgeMark({ id, compact = false }: { id: PaymentMethodId; compact?: boolean }) {
  switch (id) {
    case 'visa':
      return (
        <svg
          viewBox="0 0 40 14"
          width="34"
          height="12"
          fill="none"
          aria-hidden="true"
          className={compact ? 'h-[11px] w-auto shrink-0' : 'h-3 w-auto shrink-0'}
        >
          {/* Minimal official-style italic VISA wordmark */}
          <path
            d="M15.4 1.6L12.1 12.4H9.4L6.8 3.9C6.6 3.2 6.4 2.9 5.9 2.6C5 2.2 3.7 1.8 2.5 1.6L2.6 1.2H7C7.6 1.2 8.1 1.6 8.3 2.4L9.6 8.8L12.7 1.6H15.4Z"
            fill="#E2E8F0"
          />
          <path d="M16.8 12.4L18.7 1.6H21.3L19.4 12.4H16.8Z" fill="#E2E8F0" />
          <path
            d="M28.9 1.9C28.2 1.6 27.1 1.3 25.9 1.3C23.1 1.3 21.1 2.7 21.1 4.7C21.1 6.2 22.5 7 23.6 7.5C24.7 8 25.1 8.4 25.1 8.9C25.1 9.6 24.2 10 23.3 10C22.1 10 21.4 9.8 20.4 9.4L20 9.2L19.5 11.7C20.3 12 21.6 12.4 23 12.4C26 12.4 27.9 11 27.9 8.8C27.9 7.6 27.1 6.7 25.5 6C24.5 5.5 23.9 5.2 23.9 4.6C23.9 4.1 24.5 3.6 25.6 3.6C26.6 3.6 27.3 3.8 27.9 4L28.2 4.1L28.9 1.9Z"
            fill="#E2E8F0"
          />
          <path
            d="M35.5 1.6H33.5C32.9 1.6 32.4 1.8 32.1 2.4L27.9 12.4H30.7L31.3 10.8H34.7L35 12.4H37.5L35.5 1.6ZM32.1 8.7L33.5 4.8L34.3 8.7H32.1Z"
            fill="#E2E8F0"
          />
          <path
            d="M2.6 1.2H7C7.6 1.2 8.1 1.6 8.3 2.4L8.7 4.2L5.9 2.6C5 2.2 3.7 1.8 2.5 1.6L2.6 1.2Z"
            fill="#38BDF8"
            fillOpacity="0.85"
          />
        </svg>
      );

    case 'mastercard':
      return (
        <svg
          viewBox="0 0 24 16"
          width="21"
          height="14"
          fill="none"
          aria-hidden="true"
          className={compact ? 'h-3 w-auto shrink-0' : 'h-3.5 w-auto shrink-0'}
        >
          <circle cx="9.2" cy="8" r="5.6" fill="#EB001B" fillOpacity="0.86" />
          <circle cx="14.8" cy="8" r="5.6" fill="#F79E1B" fillOpacity="0.86" />
          <path
            d="M12 3.55A5.58 5.58 0 0 1 14.1 8 5.58 5.58 0 0 1 12 12.45 5.58 5.58 0 0 1 9.9 8 5.58 5.58 0 0 1 12 3.55Z"
            fill="#FF5F00"
            fillOpacity="0.92"
          />
        </svg>
      );

    case 'lankaqr':
      return (
        <svg
          viewBox="0 0 16 16"
          width="14"
          height="14"
          fill="none"
          aria-hidden="true"
          className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'}
        >
          <rect
            x="1.75"
            y="1.75"
            width="4.5"
            height="4.5"
            rx="0.9"
            stroke="#38BDF8"
            strokeWidth="1.4"
          />
          <rect x="3.35" y="3.35" width="1.3" height="1.3" fill="#38BDF8" />
          <rect
            x="9.75"
            y="1.75"
            width="4.5"
            height="4.5"
            rx="0.9"
            stroke="#34D399"
            strokeWidth="1.4"
          />
          <rect x="11.35" y="3.35" width="1.3" height="1.3" fill="#34D399" />
          <rect
            x="1.75"
            y="9.75"
            width="4.5"
            height="4.5"
            rx="0.9"
            stroke="#F59E0B"
            strokeWidth="1.4"
          />
          <rect x="3.35" y="11.35" width="1.3" height="1.3" fill="#F59E0B" />
          <path
            d="M9.75 9.75h1.8v1.8h-1.8zM12.45 9.75h1.8v1.8h-1.8zM9.75 12.45h1.8v1.8h-1.8zM12.45 12.45h1.8v1.8h-1.8z"
            fill="#E2E8F0"
            fillOpacity="0.9"
          />
        </svg>
      );

    case 'koko':
      return (
        <img
          src="/images/koko-logo.png"
          alt="KOKO"
          draggable={false}
          className={`${
            compact ? 'h-[16px]' : 'h-[18px]'
          } w-auto shrink-0 object-contain select-none drop-shadow-[0_0_2px_rgba(255,255,255,0.15)]`}
        />
      );

    case 'bank-transfer':
      return (
        <svg
          viewBox="0 0 16 16"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={
            compact
              ? 'h-3 w-3 shrink-0 text-slate-300/85'
              : 'h-3.5 w-3.5 shrink-0 text-slate-300/85'
          }
        >
          <path d="M2.2 6.2L8 2.6l5.8 3.6H2.2Z" />
          <path d="M4 6.5v4.8M8 6.5v4.8M12 6.5v4.8" />
          <path d="M2.2 13.2h11.6" />
        </svg>
      );

    case 'pay-at-store':
      return (
        <svg
          viewBox="0 0 16 16"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={
            compact
              ? 'h-3 w-3 shrink-0 text-slate-300/85'
              : 'h-3.5 w-3.5 shrink-0 text-slate-300/85'
          }
        >
          <path d="M2.4 6.2l.9-3.1h9.4l.9 3.1" />
          <path d="M2.2 6.2a2.1 2.1 0 0 0 3.9 0 2.1 2.1 0 0 0 3.8 0 2.1 2.1 0 0 0 3.9 0" />
          <path d="M3.2 7.8v5.1h9.6V7.8" />
          <path d="M6.6 12.9v-3h2.8v3" />
        </svg>
      );
  }
}

export function PaymentBadgesStrip({
  variant = 'footer',
  testId = 'payment-badges-strip',
  ariaLabel = 'Accepted payment and fulfillment methods',
  className = '',
}: PaymentBadgesStripProps) {
  const isPdp = variant === 'pdp';
  const isCart = variant === 'cart';
  const layoutClass = isPdp
    ? 'flex-wrap gap-1.5'
    : isCart
      ? 'flex-wrap gap-1.5'
      : 'flex-wrap gap-2';

  const pillSizeClass = isPdp
    ? 'h-6.5 gap-1 px-2 text-[10px]'
    : isCart
      ? 'h-6.5 gap-1.5 px-2.5 text-[10.5px]'
      : 'h-7 gap-1.5 px-2.5 text-[11px]';

  return (
    <div
      data-testid={testId}
      role="list"
      aria-label={ariaLabel}
      className={`flex items-center justify-center ${layoutClass} ${className}`}
    >
      {ACCEPTED_PAYMENT_METHODS.map((method) => {
        const isVisa = method.id === 'visa';
        const isKoko = method.id === 'koko';

        return (
          <span
            key={method.id}
            role="listitem"
            aria-label={method.ariaLabel}
            className={`inline-flex shrink-0 cursor-default select-none items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] font-sans font-medium leading-none tracking-[0.01em] text-slate-300/90 backdrop-blur-md ${pillSizeClass}`}
          >
            <PaymentBadgeMark id={method.id} compact={isPdp} />
            {isKoko ? null : isVisa ? (
              <span className="sr-only">{method.label}</span>
            ) : (
              <span className="whitespace-nowrap">{method.label}</span>
            )}
          </span>
        );
      })}
    </div>
  );
}
