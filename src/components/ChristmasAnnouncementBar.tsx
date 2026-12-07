import { ArrowRight } from 'lucide-react';
import { CHRISTMAS_SALE_CONFIG, ENABLE_CHRISTMAS_SALE } from '../config/seasonal';

interface ChristmasAnnouncementBarProps {
  onShopDeals?: () => void;
}

export function ChristmasAnnouncementBar({
  onShopDeals,
}: ChristmasAnnouncementBarProps) {
  if (!ENABLE_CHRISTMAS_SALE) return null;

  return (
    <div
      role="region"
      aria-label="Christmas Limited Time Sale announcement"
      data-testid="christmas-announcement-bar"
      className="relative w-full border-b border-[#F3D19E]/30 bg-gradient-to-r from-[#6B0D1A] via-[#941425] to-[#6B0D1A] text-white shadow-[0_6px_22px_-8px_rgba(148,20,37,0.75)]"
    >
      {/* Subtle champagne-gold top hairline sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F6D69E]/55 to-transparent"
      />

      <div className="mx-auto flex min-h-[36px] max-w-[1600px] items-center justify-center gap-3 px-3 py-1.5 text-center sm:px-6">
        <p className="text-[11px] font-medium leading-snug tracking-[0.015em] text-white sm:text-[12.5px]">
          {CHRISTMAS_SALE_CONFIG.announcementText}
        </p>

        {onShopDeals ? (
          <button
            type="button"
            data-testid="announcement-shop-deals-btn"
            onClick={onShopDeals}
            className="hidden shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-white/30 bg-white/12 px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.02em] text-white transition-colors duration-150 hover:border-white/60 hover:bg-white hover:text-[#6B0D1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:inline-flex"
          >
            <span>Shop Sale</span>
            <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
