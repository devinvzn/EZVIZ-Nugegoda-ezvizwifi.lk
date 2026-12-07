/**
 * Seasonal holiday feature flags for EZVIZ WiFi Nugegoda.
 * Set `ENABLE_CHRISTMAS_SNOW` to `false` after the holiday season to cleanly disable snowfall sitewide.
 */
export const ENABLE_CHRISTMAS_SNOW = true;

/**
 * Site-wide Christmas Limited Time Sale configuration (valid through December 25th).
 * Set `ENABLE_CHRISTMAS_SALE` to `false` after December 25th to cleanly retire festive sale banners and badges.
 */
export const ENABLE_CHRISTMAS_SALE = true;

export const CHRISTMAS_SALE_CONFIG = {
  announcementText:
    '🎄 Christmas Limited Time Sale – Special festive prices valid only until December 25th!',
  heroEyebrow: 'Christmas Limited Time Sale',
  heroHeadline: 'Celebrate Safely – Exclusive Christmas Pricing Active',
  validityLabel: 'Valid only until December 25th',
  shortValidityLabel: 'Valid until Dec 25',
  dealBadgeLabel: 'Christmas Deal',
  endMonthIndex: 11, // December (0-indexed)
  endDayOfMonth: 25,
} as const;

export interface SnowfallConfig {
  desktopParticleCount: number;
  mobileParticleCount: number;
  mobileBreakpointPx: number;
  minRadiusPx: number;
  maxRadiusPx: number;
  minOpacity: number;
  maxOpacity: number;
  minFallSpeedPxPerSec: number;
  maxFallSpeedPxPerSec: number;
  baseWindPxPerSec: number;
  minSwayAmplitudePx: number;
  maxSwayAmplitudePx: number;
  minSwaySpeedRadPerSec: number;
  maxSwaySpeedRadPerSec: number;
}

export const SNOWFALL_CONFIG: SnowfallConfig = {
  desktopParticleCount: 60,
  mobileParticleCount: 30,
  mobileBreakpointPx: 768,
  minRadiusPx: 1.0,
  maxRadiusPx: 3.5,
  minOpacity: 0.15,
  maxOpacity: 0.55,
  minFallSpeedPxPerSec: 16,
  maxFallSpeedPxPerSec: 44,
  baseWindPxPerSec: 6.5,
  minSwayAmplitudePx: 6,
  maxSwayAmplitudePx: 18,
  minSwaySpeedRadPerSec: 0.35,
  maxSwaySpeedRadPerSec: 0.95,
};
